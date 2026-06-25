import axios from "axios";

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api/v1"
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem("admin_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

http.interceptors.response.use(
  (response) => {
    const body = response.data;
    if (body?.code === 0) return body.data;
    if (body?.code && body.code !== 0) {
      return Promise.reject(new Error(body.message || "请求失败"));
    }
    return body;
  },
  (error) => {
    const message = error?.response?.data?.message || error?.message || "网络请求失败";
    return Promise.reject(new Error(message));
  }
);

export async function login(username: string, password: string) {
  return http.post<never, { token: string; admin: { username: string; role: string } }>("/auth/admin-login", {
    username,
    password
  });
}

export async function getDashboard() {
  return http.get<never, Record<string, number>>("/admin/dashboard");
}

export type ReadinessCheck = {
  ready: boolean;
  missing: string[];
  next: string;
};

export type Readiness = {
  appEnv: string;
  publicConfig: Record<string, string>;
  checks: Record<string, ReadinessCheck>;
  phase: string;
};

export async function getReadiness() {
  return http.get<never, Readiness>("/system/readiness");
}

export async function exportBackup() {
  return http.get<never, { exportedAt: string; version: string; data: Record<string, unknown[]> }>("/admin/export");
}

export type ImportPreview = {
  checkedAt: string;
  resources: { resource: string; currentCount: number; incomingCount: number; delta: number }[];
};

export async function previewImport(backup: unknown) {
  return http.post<never, ImportPreview>("/admin/import/preview", { backup });
}

export async function restoreImport(backup: unknown, confirmText: string) {
  return http.post<never, { restoredAt: string; resources: { resource: string; count: number }[] }>("/admin/import/restore", {
    backup,
    confirmText
  });
}

export async function listResource(resource: string) {
  return http.get<never, Record<string, unknown>[]>(`/admin/${resource}`);
}

export async function createResource(resource: string, data: Record<string, unknown>) {
  return http.post<never, Record<string, unknown>>(`/admin/${resource}`, data);
}

export async function updateResource(resource: string, id: number, data: Record<string, unknown>) {
  return http.put<never, Record<string, unknown>>(`/admin/${resource}/${id}`, data);
}

export async function deleteResource(resource: string, id: number) {
  return http.delete<never, Record<string, unknown>>(`/admin/${resource}/${id}`);
}

export async function uploadImage(file: File) {
  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
  return http.post<never, { filename: string; size: number; url: string }>("/admin/uploads", {
    filename: file.name,
    base64
  });
}
