import {
  createHash,
  randomBytes,
  randomUUID,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import dns from "node:dns";
import { MongoClient, Collection, Db, ObjectId } from "mongodb";
import {
  ensureSmsIndexes,
  handleSmsRequest,
  publicExtendedUser,
  type AuthUserRecord,
} from "./sms";

try {
  dns.setServers(["8.8.8.8", "1.1.1.1", "8.8.4.4"]);
} catch {}

const scrypt = promisify(scryptCallback);

let client: MongoClient | null = null;
let databaseRef: Db;
let data: Collection;
let users: Collection;
let sessions: Collection;
let passwordResets: Collection;
let alumniRegistrations: Collection;
let dbPromise: Promise<void> | null = null;

const loginAttempts = new Map<string, number[]>();
const passwordResetAttempts = new Map<string, number[]>();
const alumniSubmitAttempts = new Map<string, number[]>();

const collectionKeys = new Set([
  "notices",
  "events",
  "gallery",
  "slides",
  "leaders",
  "alumni",
  "parents",
  "achievements",
  "quick",
  "results",
  "videos",
  "downloads",
  "syllabus",
]);

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function getCookies(request: Request): Record<string, string> {
  try {
    const cookieHeader = request.headers.get("cookie") ?? "";
    return Object.fromEntries(
      cookieHeader
        .split(";")
        .map((cookie) => cookie.trim().split("="))
        .filter(([name, value]) => name && value)
        .map(([name, ...value]) => {
          try {
            return [name, decodeURIComponent(value.join("="))];
          } catch {
            return [name, value.join("=")];
          }
        }),
    );
  } catch {
    return {};
  }
}

async function createPasswordHash(password: string) {
  const salt = randomBytes(16);
  const hash = (await scrypt(password, salt, 64)) as Buffer;
  return {
    salt: salt.toString("hex"),
    passwordHash: Buffer.from(hash).toString("hex"),
  };
}

async function verifyPassword(password: string, user: Record<string, unknown>): Promise<boolean> {
  if (typeof user["passwordSalt"] !== "string" || typeof user["passwordHash"] !== "string") {
    return false;
  }
  const salt = Buffer.from(user["passwordSalt"], "hex");
  const expected = Buffer.from(user["passwordHash"], "hex");
  if (salt.length === 0 || expected.length === 0) return false;
  const hash = (await scrypt(password, salt, 64)) as Buffer;
  const actual = Buffer.from(hash);
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

function validUsername(value: unknown): value is string {
  return typeof value === "string" && /^[a-zA-Z0-9._-]{3,32}$/.test(value);
}

function validPassword(value: unknown): value is string {
  return typeof value === "string" && value.length >= 8 && value.length <= 256;
}

function allowRateLimitedAttempt(
  store: Map<string, number[]>,
  key: string,
  limit: number,
  windowMs: number,
): boolean {
  const now = Date.now();
  const attempts = (store.get(key) ?? []).filter((at) => now - at < windowMs);
  if (attempts.length >= limit) {
    store.set(key, attempts);
    return false;
  }
  attempts.push(now);
  store.set(key, attempts);
  return true;
}

function publicUser(user: any) {
  return publicExtendedUser(user as AuthUserRecord);
}

async function getSession(request: Request) {
  const authHeader = request.headers.get("authorization");
  const bearerToken = authHeader?.replace(/^Bearer\s+/i, "").trim();
  const cookieToken = getCookies(request)["alokdia_session"];
  const token = bearerToken || cookieToken;

  if (!token) return null;
  const session = await sessions.findOne({
    _id: hashToken(token) as any,
    expiresAt: { $gt: new Date() },
  });
  if (!session) return null;
  const user = await users.findOne({ _id: session["userId"], status: "active" });
  return user ? { session, user } : null;
}

function jsonResponse(data: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...extraHeaders,
    },
  });
}

async function readJsonBody(request: Request): Promise<Record<string, unknown>> {
  let parsed: unknown;
  try {
    parsed = await request.json();
  } catch {
    throw Object.assign(new Error("Request body must be valid JSON."), { status: 400 });
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw Object.assign(new Error("Expected a JSON object."), { status: 400 });
  }
  return parsed as Record<string, unknown>;
}

async function readJsonValue(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw Object.assign(new Error("Request body must be valid JSON."), { status: 400 });
  }
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function resolvePublicBaseUrl(request: Request): string {
  const configured = process.env["ADMIN_PUBLIC_URL"]?.trim();
  if (configured) return configured;
  const prodHost = process.env["VERCEL_PROJECT_PRODUCTION_URL"]?.trim();
  if (prodHost) return `https://${prodHost}`;
  const vercelHost = process.env["VERCEL_URL"]?.trim();
  if (vercelHost) return `https://${vercelHost}`;
  return new URL(request.url).origin;
}

async function sendPasswordResetEmail(token: string, request: Request): Promise<void> {
  const apiKey = process.env["RESEND_API_KEY"]?.trim();
  const from = process.env["RESET_EMAIL_FROM"]?.trim();
  const superAdminEmail = process.env["SUPER_ADMIN_EMAIL"]?.trim();
  const publicUrl = resolvePublicBaseUrl(request);

  if (!apiKey || !from || !superAdminEmail || !publicUrl) {
    throw Object.assign(
      new Error("Super Admin email recovery is not configured on the server."),
      { status: 503 },
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(superAdminEmail)) {
    throw Object.assign(
      new Error("The configured Super Admin email address is invalid."),
      { status: 503 },
    );
  }

  let resetUrl: URL;
  try {
    resetUrl = new URL("/admin", publicUrl);
    if (
      !["http:", "https:"].includes(resetUrl.protocol) ||
      resetUrl.username ||
      resetUrl.password
    ) {
      throw new Error("Invalid URL");
    }
  } catch {
    throw Object.assign(
      new Error("The configured admin website URL is invalid."),
      { status: 503 },
    );
  }
  resetUrl.searchParams.set("resetToken", token);
  resetUrl.hash = "";

  const emailResponse = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [superAdminEmail],
      subject: "Super Admin password reset",
      text: `A password reset was requested for the Alokdia High School Super Admin account. Open this one-time link within 30 minutes:\n\n${resetUrl}\n\nIf you did not request this, ignore this email.`,
      html: `<p>A password reset was requested for the Alokdia High School Super Admin account.</p><p><a href="${resetUrl}">Reset Super Admin password</a></p><p>This one-time link expires in 30 minutes. If you did not request this, ignore this email.</p>`,
    }),
  });

  if (!emailResponse.ok) {
    console.error(`Password reset email delivery failed (${emailResponse.status}).`);
    throw Object.assign(new Error("Could not send the password reset email."), {
      status: 502,
    });
  }
}

function isValidItems(value: unknown): boolean {
  return (
    Array.isArray(value) &&
    value.every(
      (item) => item && typeof item === "object" && Number.isSafeInteger(item.id),
    ) &&
    new Set(value.map((item) => item.id)).size === value.length
  );
}

function resolveDatabaseName(mongoUri: string): string {
  const configured = process.env["MONGODB_DB"]?.trim() || process.env["MONGODB_NAME"]?.trim();
  if (configured) return configured;
  try {
    const parsed = new URL(mongoUri);
    const fromUri = parsed.pathname.replace(/^\/+/, "").trim();
    if (fromUri) return decodeURIComponent(fromUri);
  } catch {
    // Fallback if URI isn't URL-parseable
  }
  return "alokdia_school";
}

async function ensureSuperAdmin(): Promise<void> {
  const superAdminUsername = (process.env["SUPER_ADMIN_USERNAME"] || "").trim();
  const superAdminPassword = process.env["SUPER_ADMIN_PASSWORD"] || "";

  if (!superAdminUsername && !superAdminPassword) {
    const existing = await users.findOne({ role: "superadmin" });
    if (existing) return;
  }

  if (!validUsername(superAdminUsername) || !validPassword(superAdminPassword)) {
    throw new Error("Set SUPER_ADMIN_USERNAME and SUPER_ADMIN_PASSWORD in the environment.");
  }

  const existing = await users.findOne({ role: "superadmin" });
  const { salt, passwordHash } = await createPasswordHash(superAdminPassword);

  if (existing) {
    await users.updateOne(
      { _id: existing._id },
      {
        $set: {
          username: superAdminUsername,
          usernameNormalized: superAdminUsername.toLowerCase(),
          passwordSalt: salt,
          passwordHash,
          status: "active",
        },
      },
    );
    return;
  }

  await users.insertOne({
    _id: randomUUID() as any,
    username: superAdminUsername,
    usernameNormalized: superAdminUsername.toLowerCase(),
    passwordSalt: salt,
    passwordHash,
    role: "superadmin",
    status: "active",
    createdAt: new Date(),
  });
}

export async function initDb(): Promise<void> {
  if (client) return;
  if (dbPromise) return dbPromise;

  dbPromise = (async () => {
    let mongoClient: MongoClient | null = null;
    try {
      const mongoUri = process.env["MONGODB_URI"]?.trim();
      if (!mongoUri) throw new Error("MONGODB_URI is required.");
      const databaseName = resolveDatabaseName(mongoUri);
      mongoClient = new MongoClient(mongoUri, {
        serverSelectionTimeoutMS: 10000,
        maxPoolSize: 10,
      });
      await mongoClient.connect();
      const database: Db = mongoClient.db(databaseName);
      databaseRef = database;
      data = database.collection("alokdia_data");
      users = database.collection("admin_users");
      sessions = database.collection("admin_sessions");
      passwordResets = database.collection("admin_password_resets");
      alumniRegistrations = database.collection("alumni_registrations");

      try { await users.createIndex({ usernameNormalized: 1 }, { unique: true }); } catch {}
      try { await sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }); } catch {}
      try { await passwordResets.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }); } catch {}
      try { await alumniRegistrations.createIndex({ batch: 1, section: 1 }); } catch {}
      try { await alumniRegistrations.createIndex({ createdAt: -1 }); } catch {}
      await ensureSmsIndexes(database);
      await ensureSuperAdmin();
      client = mongoClient;
    } catch (err) {
      await mongoClient?.close().catch(() => {});
      client = null;
      dbPromise = null;
      throw err;
    }
  })();

  return dbPromise;
}

export async function handleApiRequest(request: Request): Promise<Response | null> {
  const url = new URL(request.url);
  if (!url.pathname.startsWith("/api")) return null;

  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "access-control-allow-origin": "*",
        "access-control-allow-methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
        "access-control-allow-headers": "content-type, authorization, cookie",
      },
    });
  }

  try {
    await initDb();

    // Health check
    if (url.pathname === "/api" || url.pathname === "/api/health") {
      const count = await alumniRegistrations.countDocuments();
      return jsonResponse({
        ok: true,
        message: "Alokdia Full-Stack API is running",
        db: alumniRegistrations.dbName,
        totalAlumniRegistrations: count,
      });
    }

    // Current Session
    if (url.pathname === "/api/auth/me" && request.method === "GET") {
      const auth = await getSession(request);
      return jsonResponse({ user: auth ? publicUser(auth.user) : null });
    }

    // Login
    if (url.pathname === "/api/auth/login" && request.method === "POST") {
      const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
      const attempts = loginAttempts.get(ip) ?? [];
      const recentAttempts = attempts.filter((at) => Date.now() - at < 60_000);
      if (recentAttempts.length >= 10) {
        return jsonResponse({ error: "Too many sign-in attempts. Try again in one minute." }, 429);
      }

      let body: any = {};
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ error: "Invalid JSON body." }, 400);
      }

      if (typeof body.username !== "string" || typeof body.password !== "string") {
        return jsonResponse({ error: "Username and password are required." }, 400);
      }

      const user = await users.findOne({
        usernameNormalized: body.username.trim().toLowerCase(),
      });
      if (!user || !(await verifyPassword(body.password, user))) {
        recentAttempts.push(Date.now());
        loginAttempts.set(ip, recentAttempts);
        return jsonResponse({ error: "Incorrect username or password." }, 401);
      }
      if (user["status"] !== "active") {
        return jsonResponse({ error: "This account is awaiting Super Admin approval." }, 403);
      }

      loginAttempts.delete(ip);
      const token = randomBytes(32).toString("base64url");
      const expiresAt = new Date(
        Date.now() + (body.remember === true ? 30 : 1) * 24 * 60 * 60 * 1000,
      );
      await sessions.insertOne({
        _id: hashToken(token) as any,
        userId: user._id,
        expiresAt,
        createdAt: new Date(),
      });

      const maxAge = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
      const isProd = process.env["NODE_ENV"] === "production" || Boolean(process.env["VERCEL"]);
      const setCookie = `alokdia_session=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/api; Max-Age=${maxAge}${isProd ? "; Secure" : ""}`;

      return jsonResponse(
        { user: publicUser(user), token },
        200,
        { "set-cookie": setCookie },
      );
    }

    // Logout
    if (url.pathname === "/api/auth/logout" && request.method === "POST") {
      const auth = await getSession(request);
      if (auth) {
        await sessions.deleteOne({ _id: auth.session._id });
      }
      const isProd = process.env["NODE_ENV"] === "production" || Boolean(process.env["VERCEL"]);
      return jsonResponse({ ok: true }, 200, {
        "set-cookie": `alokdia_session=; HttpOnly; SameSite=Lax; Path=/api; Max-Age=0${isProd ? "; Secure" : ""}`,
      });
    }

    // Admin Register (Requested account, awaiting Super Admin approval)
    if (url.pathname === "/api/auth/register" && request.method === "POST") {
      const body = await readJsonBody(request);

      const username = typeof body["username"] === "string" ? body["username"].trim() : "";
      if (!validUsername(username) || !validPassword(body["password"])) {
        return jsonResponse(
          {
            error:
              "Username must be 3-32 letters/numbers/._- and password must be at least 8 characters.",
          },
          400,
        );
      }

      const usernameNormalized = username.toLowerCase();
      if (await users.findOne({ usernameNormalized })) {
        return jsonResponse({ error: "That username is already in use." }, 409);
      }

      try {
        const { salt, passwordHash } = await createPasswordHash(body["password"]);
        await users.insertOne({
          _id: randomUUID() as any,
          username,
          usernameNormalized,
          passwordSalt: salt,
          passwordHash,
          role: "admin",
          status: "pending",
          createdAt: new Date(),
        });
      } catch (error: any) {
        if (error?.code === 11000) {
          return jsonResponse({ error: "That username is already in use." }, 409);
        }
        throw error;
      }

      return jsonResponse(
        { message: "Registration received. Wait for Super Admin approval." },
        201,
      );
    }

    // Forgot Password
    if (url.pathname === "/api/auth/forgot-password" && request.method === "POST") {
      const ip = getClientIp(request);
      if (!allowRateLimitedAttempt(passwordResetAttempts, `ip:${ip}`, 3, 15 * 60_000)) {
        return jsonResponse({ error: "Too many reset requests. Try again later." }, 429);
      }

      const user = await users.findOne({ role: "superadmin", status: "active" });
      if (user) {
        if (!allowRateLimitedAttempt(passwordResetAttempts, `user:${user._id}`, 1, 5 * 60_000)) {
          return jsonResponse({
            message: "If email recovery is configured, a reset link will be sent to the Super Admin email.",
          });
        }
        const token = randomBytes(32).toString("base64url");
        const tokenHash = hashToken(token);
        await passwordResets.deleteMany({ userId: user._id });
        await passwordResets.insertOne({
          _id: tokenHash as any,
          userId: user._id,
          expiresAt: new Date(Date.now() + 30 * 60_000),
          createdAt: new Date(),
        });
        await sendPasswordResetEmail(token, request);
      }

      return jsonResponse({
        message: "If email recovery is configured, a reset link will be sent to the Super Admin email.",
      });
    }

    // Reset Password
    if (url.pathname === "/api/auth/reset-password" && request.method === "POST") {
      const ip = getClientIp(request);
      if (!allowRateLimitedAttempt(passwordResetAttempts, `reset-ip:${ip}`, 10, 15 * 60_000)) {
        return jsonResponse({ error: "Too many reset attempts. Try again later." }, 429);
      }
      const body = await readJsonBody(request);
      if (typeof body["token"] !== "string" || !validPassword(body["password"])) {
        return jsonResponse(
          { error: "A valid reset link and a password of at least 8 characters are required." },
          400,
        );
      }
      const reset = await passwordResets.findOneAndDelete({
        _id: hashToken(body["token"]) as any,
        expiresAt: { $gt: new Date() },
      });
      if (!reset) {
        return jsonResponse({ error: "This password reset link is invalid or has expired." }, 400);
      }
      const user = await users.findOne({
        _id: reset["userId"],
        role: "superadmin",
        status: "active",
      });
      if (!user) {
        return jsonResponse({ error: "This password reset link is invalid or has expired." }, 400);
      }
      const { salt, passwordHash } = await createPasswordHash(body["password"]);
      await users.updateOne(
        { _id: user._id, role: "superadmin", status: "active" },
        { $set: { passwordSalt: salt, passwordHash, updatedAt: new Date() } },
      );
      await passwordResets.deleteMany({ userId: user._id });
      await sessions.deleteMany({ userId: user._id });
      return jsonResponse({
        message: "Super Admin password has been reset. Sign in with the new password.",
      });
    }

    // Change Username
    if (url.pathname === "/api/auth/change-username" && request.method === "POST") {
      const auth = await getSession(request);
      if (!auth) return jsonResponse({ error: "Please sign in to continue." }, 401);

      const body = await readJsonBody(request);
      const username = typeof body["username"] === "string" ? body["username"].trim() : "";
      if (!validUsername(username) || typeof body["currentPassword"] !== "string") {
        return jsonResponse({ error: "Username must be 3-32 letters/numbers/._-." }, 400);
      }
      if (!(await verifyPassword(body["currentPassword"], auth.user))) {
        return jsonResponse({ error: "Current password is incorrect." }, 401);
      }
      try {
        await users.updateOne(
          { _id: auth.user._id },
          {
            $set: {
              username,
              usernameNormalized: username.toLowerCase(),
              updatedAt: new Date(),
            },
          },
        );
      } catch (error: any) {
        if (error?.code === 11000) {
          return jsonResponse({ error: "That username is already in use." }, 409);
        }
        throw error;
      }
      return jsonResponse({ user: { ...publicUser(auth.user), username } });
    }

    // Change Password
    if (url.pathname === "/api/auth/change-password" && request.method === "POST") {
      const auth = await getSession(request);
      if (!auth) return jsonResponse({ error: "Please sign in to continue." }, 401);

      const body = await readJsonBody(request);
      if (typeof body["currentPassword"] !== "string" || !validPassword(body["password"])) {
        return jsonResponse({ error: "New password must be at least 8 characters." }, 400);
      }
      if (!(await verifyPassword(body["currentPassword"], auth.user))) {
        return jsonResponse({ error: "Current password is incorrect." }, 401);
      }
      const { salt, passwordHash } = await createPasswordHash(body["password"]);
      await users.updateOne(
        { _id: auth.user._id },
        { $set: { passwordSalt: salt, passwordHash, updatedAt: new Date() } },
      );
      await sessions.deleteMany({ userId: auth.user._id, _id: { $ne: auth.session._id } });
      return jsonResponse({ ok: true });
    }

    // Image Upload (ImgBB)
    if (url.pathname === "/api/upload" && request.method === "POST") {
      const auth = await getSession(request);
      if (!auth || !["superadmin", "admin"].includes(String(auth.user["role"]))) {
        return jsonResponse({ error: "Admin access is required." }, auth ? 403 : 401);
      }

      const body = await readJsonBody(request);
      if (
        typeof body["image"] !== "string" ||
        body["image"].length > 8 * 1024 * 1024 ||
        !/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=\s]+$/.test(body["image"])
      ) {
        return jsonResponse(
          { error: "The image must be a JPEG, JPG, PNG, or WebP smaller than 6 MB." },
          400,
        );
      }
      const apiKey = process.env["IMGBB_API_KEY"];
      if (!apiKey) return jsonResponse({ error: "Image upload is not configured." }, 503);
      const form = new FormData();
      form.set("image", body["image"].slice(body["image"].indexOf(",") + 1));
      const uploadResponse = await fetch(
        `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
        { method: "POST", body: form },
      );
      const uploadResult: any = await uploadResponse.json();
      if (!uploadResponse.ok || !uploadResult.success || typeof uploadResult.data?.url !== "string") {
        return jsonResponse(
          { error: uploadResult.error?.message ?? `ImgBB upload failed (${uploadResponse.status}).` },
          502,
        );
      }
      return jsonResponse({ url: uploadResult.data.url });
    }

    // Alumni Registration
    if (url.pathname === "/api/alumni/register" && request.method === "POST") {
      const ip = getClientIp(request);
      if (!allowRateLimitedAttempt(alumniSubmitAttempts, `alumni:${ip}`, 10, 10 * 60_000)) {
        return jsonResponse(
          { error: "খুব বেশি অনুরোধ পাঠানো হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।" },
          429,
        );
      }
      const body = await readJsonBody(request);
      const name = typeof body["name"] === "string" ? body["name"].trim() : "";
      const phone = typeof body["phone"] === "string" ? body["phone"].trim() : "";
      const whatsapp = typeof body["whatsapp"] === "string" ? body["whatsapp"].trim() : "";
      const email = typeof body["email"] === "string" ? body["email"].trim() : "";
      const batch = typeof body["batch"] === "string" ? body["batch"].trim() : "";
      const section = typeof body["section"] === "string" ? body["section"].trim() : "";
      const profession = typeof body["profession"] === "string" ? body["profession"].trim() : "";
      const address = typeof body["address"] === "string" ? body["address"].trim() : "";
      let photo = typeof body["photo"] === "string" ? body["photo"].trim() : "";

      if (!name || name.length < 2 || name.length > 100) {
        return jsonResponse({ error: "অনুগ্রহ করে আপনার সঠিক নাম প্রদান করুন।" }, 400);
      }
      if (!phone || phone.length < 6 || phone.length > 25) {
        return jsonResponse({ error: "অনুগ্রহ করে আপনার সঠিক মোবাইল নম্বর প্রদান করুন।" }, 400);
      }
      if (!batch || batch.length < 1 || batch.length > 30) {
        return jsonResponse({ error: "অনুগ্রহ করে আপনার পাসের সন বা ব্যাচ প্রদান করুন।" }, 400);
      }

      if (
        photo &&
        photo.startsWith("data:image/") &&
        process.env["IMGBB_API_KEY"]
      ) {
        try {
          const apiKey = process.env["IMGBB_API_KEY"];
          const form = new FormData();
          form.set("image", photo.slice(photo.indexOf(",") + 1));
          const uploadRes = await fetch(
            `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
            { method: "POST", body: form },
          );
          const uploadJson: any = await uploadRes.json();
          if (uploadRes.ok && uploadJson?.success && typeof uploadJson?.data?.url === "string") {
            photo = uploadJson.data.url;
          }
        } catch (imgError) {
          console.warn("Could not upload alumni photo to ImgBB:", imgError);
        }
      }

      const doc = {
        _id: randomUUID() as any,
        name,
        phone,
        whatsapp: whatsapp || phone,
        email,
        batch,
        section,
        profession,
        address,
        photo,
        createdAt: new Date(),
      };

      await alumniRegistrations.insertOne(doc);
      return jsonResponse(
        {
          ok: true,
          message: "আপনার তথ্য সফলভাবে সংরক্ষিত হয়েছে। আলোকদিয়া উচ্চ বিদ্যালয়ের প্রাক্তন পরিবারে স্বাগতম!",
          id: doc._id,
        },
        201,
      );
    }

    // Alumni Registrations list
    if (url.pathname === "/api/alumni/registrations" && request.method === "GET") {
      const auth = await getSession(request);
      if (!auth || !["superadmin", "admin"].includes(String(auth.user["role"]))) {
        return jsonResponse({ error: "Admin access is required." }, auth ? 403 : 401);
      }

      const batchFilter = url.searchParams.get("batch")?.trim();
      const sectionFilter = url.searchParams.get("section")?.trim();
      const filter: Record<string, any> = {};
      if (batchFilter && batchFilter !== "all") {
        filter["batch"] = batchFilter;
      }
      if (sectionFilter && sectionFilter !== "all") {
        filter["section"] = sectionFilter;
      }

      const rawItems = await alumniRegistrations.find(filter).sort({ createdAt: -1 }).toArray();
      const items = rawItems.map((item) => ({
        id: item._id,
        name: item["name"],
        phone: item["phone"],
        whatsapp: item["whatsapp"] || item["phone"],
        email: item["email"] || "",
        batch: item["batch"],
        section: item["section"] || "",
        profession: item["profession"] || "",
        address: item["address"] || "",
        photo: item["photo"] || "",
        createdAt: item["createdAt"],
      }));

      return jsonResponse({ ok: true, items });
    }

    // Delete Alumni Registration
    const parts = url.pathname.split("/").filter(Boolean);
    if (
      parts[0] === "api" &&
      parts[1] === "alumni" &&
      parts[2] === "registrations" &&
      parts.length === 4 &&
      request.method === "DELETE"
    ) {
      const auth = await getSession(request);
      if (!auth || !["superadmin", "admin"].includes(String(auth.user["role"]))) {
        return jsonResponse({ error: "Admin access is required." }, auth ? 403 : 401);
      }
      const targetId = decodeURIComponent(parts[3] ?? "");
      const orConditions: any[] = [{ _id: targetId as any }, { id: targetId as any }];
      if (ObjectId.isValid(targetId)) {
        try {
          orConditions.push({ _id: new ObjectId(targetId) });
        } catch {}
      }
      await alumniRegistrations.deleteOne({ $or: orConditions });
      return jsonResponse({ ok: true, message: "নিবন্ধন তথ্য মুছে ফেলা হয়েছে।" });
    }

    // Admin operations (Super Admin only)
    if (url.pathname.startsWith("/api/admin/")) {
      const auth = await getSession(request);
      if (!auth || auth.user["role"] !== "superadmin") {
        return jsonResponse({ error: "Super Admin access is required." }, 403);
      }

      // Seed defaults
      if (url.pathname === "/api/admin/seed-defaults" && request.method === "POST") {
        const body = await readJsonBody(request);
        if (
          !body["collections"] ||
          typeof body["collections"] !== "object" ||
          Array.isArray(body["collections"]) ||
          !body["school"] ||
          typeof body["school"] !== "object" ||
          Array.isArray(body["school"])
        ) {
          return jsonResponse({ error: "Default collections and school settings are required." }, 400);
        }

        const entries = Object.entries(body["collections"] as Record<string, unknown>);
        if (
          entries.length === 0 ||
          entries.some(([key, items]) => !collectionKeys.has(key) || !isValidItems(items))
        ) {
          return jsonResponse({ error: "Default collections are invalid or incomplete." }, 400);
        }
        for (const [key, items] of entries) {
          await data.updateOne(
            { _id: key as any },
            { $setOnInsert: { _id: key as any, items, updatedAt: new Date() } },
            { upsert: true },
          );
        }
        await data.updateOne(
          { _id: "school" as any },
          { $setOnInsert: { _id: "school" as any, data: body["school"], updatedAt: new Date() } },
          { upsert: true },
        );
        return jsonResponse({ ok: true });
      }

      // Admin Users list
      if (url.pathname === "/api/admin/users" && request.method === "GET") {
        const accountList = await users
          .find({}, { projection: { username: 1, role: 1, status: 1, createdAt: 1 } })
          .sort({ createdAt: 1 })
          .toArray();
        return jsonResponse({ users: accountList.map(publicUser) });
      }

      // Approve Admin User
      const approvalMatch = url.pathname.match(/^\/api\/admin\/users\/([0-9a-f-]+)\/approve$/i);
      if (approvalMatch && request.method === "POST") {
        const result = await users.updateOne(
          { _id: approvalMatch[1] as any, role: "admin", status: "pending" },
          { $set: { status: "active", approvedBy: auth.user._id, approvedAt: new Date() } },
        );
        if (result.matchedCount === 0) {
          return jsonResponse({ error: "Pending account not found." }, 404);
        }
        return jsonResponse({ ok: true });
      }

      // Delete Admin User
      const deleteMatch = url.pathname.match(/^\/api\/admin\/users\/([0-9a-f-]+)$/i);
      if (deleteMatch && request.method === "DELETE") {
        const result = await users.deleteOne({ _id: deleteMatch[1] as any, role: "admin" });
        if (result.deletedCount === 0) {
          return jsonResponse({ error: "Admin account not found." }, 404);
        }
        await sessions.deleteMany({ userId: deleteMatch[1] });
        return jsonResponse({ ok: true });
      }

      return jsonResponse({ error: "Endpoint not found" }, 404);
    }

    // Collections
    if (parts[0] === "api" && parts[1] === "collections" && parts.length === 3) {
      const collection = parts[2] ?? "";
      if (!collectionKeys.has(collection)) {
        return jsonResponse({ error: "Unknown collection" }, 404);
      }

      if (request.method === "GET") {
        const record = await data.findOne({ _id: collection as any });
        return jsonResponse({ items: record?.["items"] ?? null });
      }

      if (request.method === "PUT") {
        const auth = await getSession(request);
        if (!auth || !["superadmin", "admin"].includes(String(auth.user["role"]))) {
          return jsonResponse({ error: "Admin access is required." }, auth ? 403 : 401);
        }
        const body = await readJsonValue(request);
        if (!isValidItems(body)) {
          return jsonResponse({ error: "Expected items with unique integer ids" }, 400);
        }
        await data.replaceOne(
          { _id: collection as any },
          { _id: collection as any, items: body, updatedAt: new Date() },
          { upsert: true },
        );
        return jsonResponse({ ok: true });
      }

      if (request.method === "DELETE") {
        const auth = await getSession(request);
        if (!auth || !["superadmin", "admin"].includes(String(auth.user["role"]))) {
          return jsonResponse({ error: "Admin access is required." }, auth ? 403 : 401);
        }
        await data.deleteOne({ _id: collection as any });
        return jsonResponse({ ok: true });
      }
    }

    // School settings
    if (url.pathname === "/api/school") {
      if (request.method === "GET") {
        const record = await data.findOne({ _id: "school" as any });
        return jsonResponse({ school: record?.["data"] ?? null });
      }

      if (request.method === "PUT") {
        const auth = await getSession(request);
        if (!auth || !["superadmin", "admin"].includes(String(auth.user["role"]))) {
          return jsonResponse({ error: "Admin access is required." }, auth ? 403 : 401);
        }
        const body = await readJsonBody(request);
        await data.replaceOne(
          { _id: "school" as any },
          { _id: "school" as any, data: body, updatedAt: new Date() },
          { upsert: true },
        );
        return jsonResponse({ ok: true });
      }

      if (request.method === "DELETE") {
        const auth = await getSession(request);
        if (!auth || !["superadmin", "admin"].includes(String(auth.user["role"]))) {
          return jsonResponse({ error: "Admin access is required." }, auth ? 403 : 401);
        }
        await data.deleteOne({ _id: "school" as any });
        return jsonResponse({ ok: true });
      }
    }

    if (
      url.pathname.startsWith("/api/public/") ||
      url.pathname.startsWith("/api/portal/") ||
      url.pathname.startsWith("/api/sms/")
    ) {
      const auth = await getSession(request);
      const ip = getClientIp(request);
      const smsResponse = await handleSmsRequest({
        db: databaseRef,
        url,
        method: request.method,
        ip,
        auth: auth ? { user: auth.user as unknown as AuthUserRecord, session: auth.session as unknown as { _id: string } } : null,
        readBody: () => readJsonBody(request),
        sendJson: (payload, status = 200) => jsonResponse(payload, status),
      });
      if (smsResponse instanceof Response) return smsResponse;
    }

    return jsonResponse({ error: "Endpoint not found" }, 404);
  } catch (error: any) {
    const mongoUri = process.env["MONGODB_URI"];
    const rawMessage = error instanceof Error ? error.message : "Internal API error";
    const safeMessage = mongoUri ? rawMessage.replaceAll(mongoUri, "[redacted MongoDB URI]") : rawMessage;
    const status = typeof error?.status === "number" ? error.status : 500;
    console.error("API handler error:", safeMessage);
    return jsonResponse({ error: safeMessage }, status);
  }
}
