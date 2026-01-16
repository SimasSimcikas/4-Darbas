import { api } from "./api";

export type LoginResponse = {
  token: string;
  user: { id?: string; email: string; role?: string };
};

export async function login(email: string, password: string) {
  const res = await api.post<LoginResponse>("/auth/login", { email, password });
  return res.data;
}

export async function register(name: string, email: string, password: string) {
  const res = await api.post("/auth/register", { name, email, password });
  return res.data;
}
