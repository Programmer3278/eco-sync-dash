import axios from "axios";
import type {
  User,
  WastePickup,
  Payment,
  Message,
  CreateWastePickup,
  CreatePayment,
  CreateMessage,
  PaymentInitiate,
  PaymentResponse,
} from "@/types/api";

// Configure axios base URL - update this with your Django backend URL
const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token");
  if (token) {
    config.headers.Authorization = `JWT ${token}`;
  }

  console.log(config)
  return config;
});

// Users API
export const usersApi = {
  getAll: () => api.get<User[]>("/users/"),
  getById: (id: number) => api.get<User>(`/users/${id}/`),
  currentUser: () => api.get<User>(`/auth/users/me/`),
  update: (id: number, data: Partial<User>) =>
    api.patch<User>(`/users/${id}/`, data),
  delete: (id: number) => api.delete(`/users/${id}/`),
};

// Waste Pickups API
export const wastePickupsApi = {
  getAll: () => api.get<WastePickup[]>("/waste-pickups/"),
  getById: (id: number) => api.get<WastePickup>(`/waste-pickups/${id}/`),
  create: (data: CreateWastePickup) =>
    api.post<WastePickup>("/waste-pickups/", data),
  update: (id: number, data: Partial<WastePickup>) =>
    api.patch<WastePickup>(`/waste-pickups/${id}/`, data),
  delete: (id: number) => api.delete(`/waste-pickups/${id}/`),
};

// Payments API
export const paymentsApi = {
  getAll: () => api.get<Payment[]>("/payments/"),
  getById: (id: number) => api.get<Payment>(`/payments/${id}/`),
  create: (data: CreatePayment) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined) {
        formData.append(key, value);
      }
    });
    return api.post<Payment>("/payments/", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  initiate: (data: PaymentInitiate) =>
    api.post<PaymentResponse>("/payments/initiate/", data),
  verify: (reference: string) => api.get(`/payments/verify/${reference}/`),
  submitCash: (data: { amount: string; receipt_image: File }) => {
    const formData = new FormData();
    formData.append("amount", data.amount);
    formData.append("receipt_image", data.receipt_image);
    return api.post("/payments/cash/", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  update: (id: number, data: Partial<Payment>) =>
    api.patch<Payment>(`/payments/${id}/`, data),
  delete: (id: number) => api.delete(`/payments/${id}/`),
};

// Messages API
export const messagesApi = {
  getAll: () => api.get<Message[]>("/messages/"),
  getById: (id: number) => api.get<Message>(`/messages/${id}/`),
  create: (data: CreateMessage) => api.post<Message>("/messages/", data),
  update: (id: number, data: Partial<Message>) =>
    api.patch<Message>(`/messages/${id}/`, data),
  delete: (id: number) => api.delete(`/messages/${id}/`),
};

// Auth API (basic token auth)
export const authApi = {
  login: (username: string, password: string) =>
    api.post<{ refresh: string; access: string }>("/auth/jwt/create/", {
      username,
      password,
    }),
  logout: () => api.post("/auth/token/logout/"),
  register: (userData: {
    username: string;
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    phone: string;
    address: string;
    is_client: boolean;
  }) => api.post<User>("/auth/users/", userData),
};

export default api;
