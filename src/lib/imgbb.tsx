import { DATABASE_API, getAuthHeaders } from "@/lib/database-api";

type ImgbbResponse = {
  url?: string;
  error?: string;
};

export async function uploadImageToImgbb({ data }: { data: { image: string } }) {
  const response = await fetch(`${DATABASE_API}/upload`, {
    method: "POST",
    credentials: "include",
    headers: getAuthHeaders({ "content-type": "application/json" }),
    body: JSON.stringify(data),
  });
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error(`ছবি আপলোড সার্ভার থেকে অপ্রত্যাশিত প্রতিক্রিয়া এসেছে (${response.status})`);
  }
  const result = (await response.json()) as ImgbbResponse;
  if (!response.ok || !result.url) {
    throw new Error(result.error ?? `ImgBB upload failed (${response.status}).`);
  }
  return { url: result.url };
}
