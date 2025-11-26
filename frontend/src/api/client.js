import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const register = (payload) => api.post("/auth/register", payload);
export const login = (payload) => api.post("/auth/login", payload);

export const fetchProjects = () => api.get("/projects/all");
export const createProject = (payload) => api.post("/projects/create", payload);
export const getProject = (projectId) => api.get(`/projects/${projectId}`);
export const refineSection = (projectId, payload) =>
  api.post(`/projects/${projectId}/refine`, payload);
export const exportProject = (projectId) =>
  api.get(`/export/${projectId}`, { responseType: "blob" });

export default api;


