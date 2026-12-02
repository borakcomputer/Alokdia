import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { adminApi, adminLogin, adminLogout, getAdminSession } from "@/components/admin/AdminLogin";
import { getAuthToken, normalizeApiBase, setAuthToken } from "@/lib/database-api";

describe("API base URL normalization", () => {
  it("appends /api when an external backend URL has no path", () => {
    expect(normalizeApiBase("https://alokdia-back.vercel.app")).toBe(
      "https://alokdia-back.vercel.app/api",
    );
    expect(normalizeApiBase("https://alokdia-back.vercel.app/")).toBe(
      "https://alokdia-back.vercel.app/api",
    );
    expect(normalizeApiBase("https://alokdia-back.vercel.app/api/")).toBe(
      "https://alokdia-back.vercel.app/api",
    );
  });
});

describe("Admin authentication token handling", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    setAuthToken(null);
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    setAuthToken(null);
    vi.unstubAllGlobals();
  });

  it("stores bearer token on login and sends it on subsequent requests", async () => {
    fetchMock
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            user: { id: "u1", username: "alokdia", role: "superadmin", status: "active" },
            token: "test-token-123",
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            user: { id: "u1", username: "alokdia", role: "superadmin", status: "active" },
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        ),
      );

    const user = await adminLogin("alokdia", "alokdia1995", true);
    expect(user.username).toBe("alokdia");
    expect(getAuthToken()).toBe("test-token-123");

    const sessionUser = await getAdminSession();
    expect(sessionUser?.username).toBe("alokdia");

    const [, secondInit] = fetchMock.mock.calls[1]!;
    expect((secondInit.headers as Record<string, string>)["authorization"]).toBe(
      "Bearer test-token-123",
    );
  });

  it("clears stored token on 401 and on logout", async () => {
    setAuthToken("stale-token");
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "content-type": "application/json" },
      }),
    );

    await expect(adminApi("/sms/dashboard", undefined, "GET")).rejects.toThrow("Unauthorized");
    expect(getAuthToken()).toBeNull();

    setAuthToken("active-token");
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
    await adminLogout();
    expect(getAuthToken()).toBeNull();
  });
});
