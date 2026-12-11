import axios from "axios";

export const api = axios.create({
  baseURL: "http://localhost:3333/api",
});

// Interceptor para adicionar o token JWT em todas as requisições
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("@catel:token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
