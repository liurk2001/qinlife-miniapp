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

http.interceptors.response.use((response) => {
  const body = response.data;
  return body?.code === 0 ? body.data : body;
});

export async function login(username: string, password: string) {
  return http.post<never, { token: string; admin: { username: string; role: string } }>("/auth/admin-login", {
    username,
    password
  });
}

export async function getDashboard() {
  return http.get<never, Record<string, number>>("/admin/dashboard");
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
