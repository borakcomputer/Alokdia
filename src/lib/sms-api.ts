import { adminApi } from "@/components/admin/AdminLogin";

export const smsApi = {
  get: <T>(path: string) => adminApi<T>(path, undefined, "GET"),
  post: <T>(path: string, body?: unknown) => adminApi<T>(path, body ?? {}, "POST"),
  patch: <T>(path: string, body?: unknown) => adminApi<T>(path, body ?? {}, "PATCH"),
  put: <T>(path: string, body?: unknown) => adminApi<T>(path, body ?? {}, "PUT"),
  del: <T>(path: string) => adminApi<T>(path, undefined, "DELETE"),
};

export function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const escape = (cell: string | number) => {
    const s = String(cell ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
