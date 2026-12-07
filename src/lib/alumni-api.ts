import { DATABASE_API, getAuthHeaders, notifyAuthExpired } from "@/lib/database-api";

export type AlumniRegistrationItem = {
  id: string;
  name: string;
  phone: string;
  whatsapp: string;
  email: string;
  batch: string;
  section: string;
  profession: string;
  address: string;
  photo: string;
  createdAt: string;
};

export type AlumniRegistrationPayload = {
  name: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  batch: string;
  section?: string;
  profession?: string;
  address?: string;
  photo?: string;
};

async function safeJson<T>(response: Response): Promise<T> {
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    const text = await response.text();
    if (text.includes("<!DOCTYPE") || text.includes("<html")) {
      throw new Error(
        "ব্যাকএন্ড API সার্ভার পাওয়া যায়নি বা অফলাইনে আছে। Vercel-এ VITE_BACKEND_API এনভায়রনমেন্ট ভেরিয়েবল সেট করা আছে কিনা পরীক্ষা করুন।"
      );
    }
    throw new Error(`সার্ভার থেকে অপ্রত্যাশিত প্রতিক্রিয়া এসেছে (${response.status})`);
  }
  return response.json();
}

export async function submitAlumniRegistration(payload: AlumniRegistrationPayload): Promise<{ ok: boolean; message: string; id?: string }> {
  let response: Response;
  try {
    response = await fetch(`${DATABASE_API}/alumni/register`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি। অনুগ্রহ করে ব্যাকএন্ড চালু আছে কিনা যাচাই করুন।");
  }

  const result = await safeJson<{ ok: boolean; message: string; id?: string; error?: string }>(response);
  if (!response.ok) {
    throw new Error(result.error ?? `নিবন্ধন সম্পন্ন করা যায়নি (${response.status})`);
  }
  return result;
}

export async function fetchAlumniRegistrations(params?: {
  batch?: string;
  section?: string;
}): Promise<AlumniRegistrationItem[]> {
  const query = new URLSearchParams();
  if (params?.batch && params.batch !== "all") query.set("batch", params.batch);
  if (params?.section && params.section !== "all") query.set("section", params.section);

  const url = `${DATABASE_API}/alumni/registrations${query.toString() ? `?${query.toString()}` : ""}`;
  let response: Response;
  try {
    response = await fetch(url, {
      method: "GET",
      credentials: "include",
      headers: getAuthHeaders(),
    });
  } catch {
    throw new Error("সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।");
  }

  const result = await safeJson<{ items?: AlumniRegistrationItem[]; error?: string }>(response);
  if (response.status === 401) {
    notifyAuthExpired(result.error);
  }
  if (!response.ok) {
    throw new Error(result.error ?? `তথ্য লোড করা যায়নি (${response.status})`);
  }
  return result.items ?? [];
}

export async function deleteAlumniRegistration(id: string): Promise<boolean> {
  let response: Response;
  try {
    response = await fetch(`${DATABASE_API}/alumni/registrations/${encodeURIComponent(id)}`, {
      method: "DELETE",
      credentials: "include",
      headers: getAuthHeaders(),
    });
  } catch {
    throw new Error("সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।");
  }

  const result = await safeJson<{ error?: string }>(response);
  if (response.status === 401) {
    notifyAuthExpired(result.error);
  }
  if (!response.ok) {
    throw new Error(result.error ?? `মুছে ফেলা যায়নি (${response.status})`);
  }
  return true;
}
