"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authApi } from "@/services/api";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const [mode, setMode] = useState<"farmer" | "admin">("farmer");

  // Farmer
  const [farmerPhone, setFarmerPhone] = useState("");
  const [farmerPassword, setFarmerPassword] = useState("");
  const [farmerError, setFarmerError] = useState<string | null>(null);

  // Admin
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminError, setAdminError] = useState<string | null>(null);

  const { loginFromAuth } = useAuth();
  const router = useRouter();

  const handleFarmerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFarmerError(null);

    if (!farmerPhone.trim() || !farmerPassword) {
      setFarmerError("Mobile number and password are required.");
      return;
    }

    try {
      const res = await authApi.loginFarmer({
        phone: farmerPhone.trim(),
        password: farmerPassword,
      });
      loginFromAuth(res.data);
      router.replace("/dashboard");
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        "Farmer login failed.";
      setFarmerError(msg);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError(null);

    if (!adminEmail.trim() || !adminPassword) {
      setAdminError("Admin email and password are required.");
      return;
    }

    try {
      const res = await authApi.loginAdmin({
        email: adminEmail.trim(),
        password: adminPassword,
      });
      loginFromAuth(res.data);
      router.replace("/dashboard");
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        "Admin login failed.";
      setAdminError(msg);
    }
  };

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-soft border border-slate-100 p-6 md:p-7">
      <div className="mb-5 text-center">
        <h2 className="text-xl font-bold text-emerald-800">
          Welcome to Smart Farm
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Farmers use mobile + password. Admins use email + password.
        </p>
      </div>

      {/* Role switch */}
      <div className="flex mb-4 rounded-full bg-slate-100 p-1 text-xs">
        <button
          className={`flex-1 py-1.5 rounded-full font-semibold transition ${
            mode === "farmer"
              ? "bg-emerald-600 text-white shadow-sm"
              : "text-slate-600"
          }`}
          onClick={() => setMode("farmer")}
        >
          Farmer
        </button>
        <button
          className={`flex-1 py-1.5 rounded-full font-semibold transition ${
            mode === "admin"
              ? "bg-emerald-600 text-white shadow-sm"
              : "text-slate-600"
          }`}
          onClick={() => setMode("admin")}
        >
          Admin
        </button>
      </div>

      {mode === "farmer" ? (
        <>
          {farmerError && (
            <p className="mb-3 text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
              {farmerError}
            </p>
          )}

          <form className="space-y-4" onSubmit={handleFarmerLogin}>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Mobile Number
              </label>
              <input
                type="tel"
                value={farmerPhone}
                onChange={(e) => setFarmerPhone(e.target.value)}
                placeholder="e.g. 9876543210"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-transparent"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Password
              </label>
              <input
                type="password"
                value={farmerPassword}
                onChange={(e) => setFarmerPassword(e.target.value)}
                placeholder="********"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-transparent"
              />
              {/* Forgot password link */}
              <div className="flex justify-end mt-1">
                <Link
                  href="/farmer-forgot-password"
                  className="text-[11px] text-emerald-700 hover:underline font-medium"
                >
                  Forgot password?
                </Link>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 shadow-sm"
            >
              Login as Farmer
            </button>
          </form>

          <div className="mt-4 flex flex-col items-center gap-1">
            <Link
              href="/farmer-register"
              className="text-[11px] text-emerald-700 font-semibold"
            >
              New farmer? Register here
            </Link>
          </div>
        </>
      ) : (
        <>
          {adminError && (
            <p className="mb-3 text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
              {adminError}
            </p>
          )}

          <form className="space-y-4" onSubmit={handleAdminLogin}>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Admin Email
              </label>
              <input
                type="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-transparent"
                placeholder="admin@smartfarm.com"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Password
              </label>
              <input
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-transparent"
                placeholder="********"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 shadow-sm"
            >
              Login as Admin
            </button>
          </form>
        </>
      )}
    </div>
  );
}