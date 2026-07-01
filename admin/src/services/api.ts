import axios from "axios";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api/v1";

export const http = axios.create({
  baseURL: API_BASE_URL
});

export function apiAssetUrl(url: string) {
  if (!url) return "";
  if (url.startsWith("http://dlhhqg.cn/")) return url.replace("http://dlhhqg.cn/", "https://dlhhqg.cn/");
  if (url.startsWith("http://api.dlhhqg.cn/")) return url.replace("http://api.dlhhqg.cn/", "https://api.dlhhqg.cn/");
  const uploadPath = url.match(/https?:\/\/[^/]+(\/api\/v1\/uploads\/.+)$/)?.[1];
  if (uploadPath && API_BASE_URL.startsWith("http")) {
    return `${API_BASE_URL.replace(/\/api\/v1\/?$/, "")}${uploadPath}`;
  }
  if (/^(https?:|data:|blob:)/.test(url)) return url;
  if (url.startsWith("/api/v1/") && API_BASE_URL.startsWith("http")) {
    return `${API_BASE_URL.replace(/\/api\/v1\/?$/, "")}${url}`;
  }
  return url;
}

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
  return http.post<never, { token: string; admin: { username: string; role: string; phone?: string; canDelete?: boolean } }>("/auth/admin-login", {
    username,
    password
  });
}

export async function changeAdminPassword(currentPassword: string, nextPassword: string) {
  return http.post<never, { updatedAt: string }>("/admin/password", {
    currentPassword,
    nextPassword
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
  const prepared = await compressImage(file);
  return uploadPreparedFile(prepared.file, prepared.filename);
}

export async function uploadMedia(file: File) {
  if (file.type.startsWith("image/")) return uploadImage(file);
  return uploadPreparedFile(file, file.name);
}

async function uploadPreparedFile(file: File, filename: string) {
  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
  return http.post<never, { filename: string; size: number; url: string }>("/admin/uploads", {
    filename,
    base64
  });
}

async function compressImage(file: File) {
  if (!file.type.startsWith("image/")) {
    return { file, filename: file.name };
  }

  const image = await loadImage(file);
  if (Math.max(image.width, image.height) / Math.max(1, Math.min(image.width, image.height)) >= 2.4) {
    URL.revokeObjectURL(image.src);
    return { file, filename: file.name };
  }
  const targetBytes = 55 * 1024;
  const maxSides = [720, 640, 540, 420, 360];
  const qualities = [0.72, 0.6, 0.48, 0.36, 0.28];
  let bestBlob: Blob | null = null;

  for (const maxSide of maxSides) {
    const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
    const width = Math.max(1, Math.round(image.width * scale));
    const height = Math.max(1, Math.round(image.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) continue;
    context.fillStyle = "#fff";
    context.fillRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);

    for (const quality of qualities) {
      const blob = await canvasToJpeg(canvas, quality);
      if (!blob) continue;
      bestBlob = blob;
      if (blob.size <= targetBytes) {
        URL.revokeObjectURL(image.src);
        return compressedFile(file.name, blob);
      }
    }
  }

  URL.revokeObjectURL(image.src);
  if (!bestBlob) throw new Error("图片压缩失败，请换一张 JPG/PNG 图片");
  return compressedFile(file.name, bestBlob);
}

function compressedFile(originalName: string, blob: Blob) {
  const filename = originalName.replace(/\.[^.]+$/, "") + ".jpg";
  return {
    file: new File([blob], filename, { type: "image/jpeg" }),
    filename
  };
}

function canvasToJpeg(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/jpeg", quality);
  });
}

function loadImage(file: File) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("图片读取失败"));
    image.src = URL.createObjectURL(file);
  });
}
