// services/api.ts
import axios from "axios";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080";

export const api = axios.create({
  baseURL: API_BASE_URL,
});

// Global JWT header
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("farmerPortalToken");
    if (token) {
      config.headers = config.headers || {};
      (config.headers as any).Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// ----------- Types -----------

export type RoleApi = "FARMER" | "ADMIN";

export interface AuthResponse {
  token: string;
  role: RoleApi;
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
}

export interface DripTodayItem {
  block: string;
  startTime: string;
  endTime: string;
  fertigation: boolean;
}
export interface DripUpcomingItem {
  date: string;
  block: string;
  startTime: string;
  endTime: string;
  fertigation: boolean;
}
export interface DripScheduleResponse {
  today: DripTodayItem[];
  upcoming: DripUpcomingItem[];
}

export interface SprayItem {
  date: string;
  block: string;
  type: string;
  product: string;
  dose: string;
  waterLitres: number;
}
export interface SprayScheduleResponse {
  last?: SprayItem;
  today: SprayItem[];
  next?: SprayItem;
  future: SprayItem[];
  past: SprayItem[];
}

export interface MarketRate {
  id: number;
  mandi: string;
  pricePerKg: number;
  type: string;
  date: string;
}

export interface Vyapari {
  id: number;
  name: string;
  phone: string;
  location: string;
  packingType: string;
  lastRate?: number;
}

export interface Product {
  id: number;
  farmer: any;
  imageUrl: string | null;
  grade: string;
  quantityKg: number;
  expectedPricePerKg: number;
  status: string;
  createdAt: string;
}

export interface ChhatniRecord {
  id: number;
  type: string;
  date: string;
  blockName: string;
  notes?: string;
}

export interface PlantationRecord {
  id: number;
  blockName: string;
  plantingDate: string;
  variety?: string;
  notes?: string;
}

export interface Notification {
  id: number;
  title?: string;
  message: string;
  channels: string[];
  targetType: string;
  targetValue?: string;
  status: string;
  createdAt: string;
}

// ----------- AUTH APIs -----------

export const authApi = {
  // Registration OTP
  sendFarmerRegisterOtp: (phone: string) =>
    api.post<{ message: string; otp: string }>(
      "/api/auth/farmer/send-otp",
      null,
      { params: { phone } }
    ),

  // NEW: Forgot-password OTP
  sendFarmerForgotOtp: (phone: string) =>
    api.post<{ message: string; otp: string }>(
      "/api/auth/farmer/forgot-password/send-otp",
      null,
      { params: { phone } }
    ),

  // NEW: Reset farmer password
  resetFarmerPassword: (payload: {
    phone: string;
    otp: string;
    newPassword: string;
  }) => api.post<void>("/api/auth/farmer/forgot-password/reset", payload),

  registerFarmer: (payload: {
    name: string;
    phone: string;
    village?: string;
    district?: string;
    state?: string;
    password: string;
    otp: string;
  }) => api.post<AuthResponse>("/api/auth/farmer/register", payload),

  loginFarmer: (payload: { phone: string; password: string }) =>
    api.post<AuthResponse>("/api/auth/farmer/login", payload),

  loginAdmin: (payload: { email: string; password: string }) =>
    api.post<AuthResponse>("/api/auth/admin/login", payload),
};
// ----------- FARMER APIs -----------

export const farmerApi = {
  getDripSchedule: (farmerId: number) =>
    api.get<DripScheduleResponse>(`/api/farmers/${farmerId}/drip-schedule`),

  getSpraySchedule: (farmerId: number) =>
    api.get<SprayScheduleResponse>(`/api/farmers/${farmerId}/spray-schedule`),

  getVyapariList: () => api.get<Vyapari[]>(`/api/farmers/vyapari`),

  addChhatniRecord: (farmerId: number, payload: Partial<ChhatniRecord>) =>
    api.post<ChhatniRecord>(`/api/farmers/${farmerId}/chhatni`, payload),

  getChhatniRecords: (farmerId: number) =>
    api.get<ChhatniRecord[]>(`/api/farmers/${farmerId}/chhatni`),

  addPlantation: (farmerId: number, payload: Partial<PlantationRecord>) =>
    api.post<PlantationRecord>(
      `/api/farmers/${farmerId}/plantation`,
      payload
    ),

  getPlantationRecords: (farmerId: number) =>
    api.get<PlantationRecord[]>(`/api/farmers/${farmerId}/plantation`),

  addProduct: (farmerId: number, payload: Partial<Product>) =>
    api.post<Product>(`/api/farmers/${farmerId}/products`, payload),

  getProductsForFarmer: (farmerId: number) =>
    api.get<Product[]>(`/api/farmers/${farmerId}/products`),

  getNotifications: (farmerId: number) =>
    api.get<Notification[]>(`/api/farmers/${farmerId}/notifications`),

  // NEW: upload product image (returns { imageUrl })
  uploadProductImage: (farmerId: number, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.post<{ imageUrl: string }>(
      `/api/farmers/${farmerId}/upload-image`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
  },
};

// ----------- ADMIN APIs -----------

export const adminApi = {
  getFarmers: () => api.get<any[]>("/api/admin/farmers"),
  getFarmerById: (id: number) => api.get<any>(`/api/admin/farmers/${id}`),

  getMarketRates: () => api.get<MarketRate[]>("/api/admin/market"),
  saveMarketRate: (rate: Partial<MarketRate>) =>
    api.post<MarketRate>("/api/admin/market", rate),
  deleteMarketRate: (id: number) => api.delete(`/api/admin/market/${id}`),

  getVyapariList: () => api.get<Vyapari[]>("/api/admin/vyapari"),
  saveVyapari: (v: Partial<Vyapari>) =>
    api.post<Vyapari>("/api/admin/vyapari", v),
  deleteVyapari: (id: number) => api.delete(`/api/admin/vyapari/${id}`),

  getPendingProducts: () =>
    api.get<Product[]>("/api/admin/products/pending"),
  approveProduct: (id: number, status: "APPROVED" | "REJECTED") =>
    api.post<Product>(`/api/admin/products/${id}/approve`, null, {
      params: { status },
    }),

  saveNotification: (n: Partial<Notification>) =>
    api.post<Notification>("/api/admin/notifications", n),
  getNotifications: () =>
    api.get<Notification[]>("/api/admin/notifications"),

  assignDripSchedule: (
    farmerId: number,
    payload: {
      blockName: string;
      date: string;
      startTime: string;
      endTime: string;
      fertigation: boolean;
    }
  ) => api.post(`/api/admin/farmers/${farmerId}/drip-schedule`, payload),

  assignSpraySchedule: (
    farmerId: number,
    payload: {
      date: string;
      blockName: string;
      type: string;
      product: string;
      dose: string;
      waterLitres: number;
      note?: string;
    }
  ) => api.post(`/api/admin/farmers/${farmerId}/spray-schedule`, payload),
};