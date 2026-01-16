import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

export const API_BASE = "http://localhost:4000"; 

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem("token");
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function setToken(token: string) {
  await AsyncStorage.setItem("token", token);
}
export async function getToken() {
  return AsyncStorage.getItem("token");
}
export async function clearToken() {
  return AsyncStorage.removeItem("token");
}

export const apiClient = {
  // AUTH
  register: (payload: { name: string; email: string; password: string }) =>
    api.post("/api/auth/register", payload).then((r) => r.data),

  login: (payload: { email: string; password: string }) =>
    api.post("/api/auth/login", payload).then((r) => r.data),

  // PROJECTS
  getProjects: () => api.get("/api/projects").then((r) => r.data),
  createProject: (payload: { name: string; description?: string | null }) =>
    api.post("/api/projects", payload).then((r) => r.data),

  // TASKS
  getTasks: () => api.get("/api/tasks").then((r) => r.data),
  createTask: (payload: { projectId: string; title: string; description?: string | null }) =>
    api.post("/api/tasks", payload).then((r) => r.data),

  updateTask: (id: string, payload: { status?: "NEW" | "DONE" }) =>
    api.patch(`/api/tasks/${id}`, payload).then((r) => r.data),
};
