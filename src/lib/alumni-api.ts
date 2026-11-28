import { DATABASE_API } from "@/lib/database-api";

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

export async function submitAlumniRegistration(payload: AlumniRegistrationPayload): Promise<{ ok: boolean; message: string; id?: string }> {
  const response = await fetch(`${DATABASE_API}/alumni/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });

  const result = await response.json();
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
  const response = await fetch(url, {
    method: "GET",
    credentials: "include",
  });

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error ?? `তথ্য লোড করা যায়নি (${response.status})`);
  }
  return result.items ?? [];
}

export async function deleteAlumniRegistration(id: string): Promise<boolean> {
  const response = await fetch(`${DATABASE_API}/alumni/registrations/${encodeURIComponent(id)}`, {
    method: "DELETE",
    credentials: "include",
  });

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error ?? `মুছে ফেলা যায়নি (${response.status})`);
  }
  return true;
}
