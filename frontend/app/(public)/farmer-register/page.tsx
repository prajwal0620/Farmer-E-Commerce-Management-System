"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authApi } from "@/services/api";

export default function FarmerRegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [village, setVillage] = useState("");
  const [district, setDistrict] = useState("");
  const [state, setState] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  const [loadingOtp, setLoadingOtp] = useState(false);
  const [loadingRegister, setLoadingRegister] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [otpMessage, setOtpMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const resetMessages = () => {
    setError(null);
    setOtpMessage(null);
    setSuccessMessage(null);
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    if (!name.trim() || !phone.trim() || !password || !confirmPassword) {
      setError("Name, phone, password and confirm password are required.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Password and Confirm Password must match.");
      return;
    }

    try {
      setLoadingOtp(true);
      const res = await authApi.sendFarmerRegisterOtp(phone.trim());
      setOtpSent(true);

      // Show OTP info on page (dev/demo)
      setOtpMessage(
        `OTP sent to ${phone.trim()}. For development/testing: OTP is ${res.data.otp}.`
      );
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        "Failed to send OTP.";
      setError(msg);
    } finally {
      setLoadingOtp(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    if (!otp.trim()) {
      setError("Please enter the OTP.");
      return;
    }

    try {
      setLoadingRegister(true);
      await authApi.registerFarmer({
        name: name.trim(),
        phone: phone.trim(),
        village: village.trim() || undefined,
        district: district.trim() || undefined,
        state: state.trim() || undefined,
        password,
        otp: otp.trim(),
      });

      // Do NOT auto‑login. Just show success message on the page.
      setSuccessMessage(
        "Registration successful. Please login using your mobile number and password."
      );

      // Optional: clear OTP & password fields
      setOtp("");
      setPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        "Registration failed.";
      setError(msg);
    } finally {
      setLoadingRegister(false);
    }
  };

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-soft border border-slate-100 p-6 md:p-7">
      <div className="mb-4 text-center">
        <h2 className="text-xl font-bold text-emerald-800">
          Farmer Registration
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Create a farmer account with OTP verification. After registration,
          login to access your dashboard.
        </p>
      </div>

      {/* Messages */}
      {error && (
        <p className="mb-2 text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
          {error}
        </p>
      )}
      {otpMessage && (
        <p className="mb-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2">
          {otpMessage}
        </p>
      )}
      {successMessage && (
        <p className="mb-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2">
          {successMessage}
        </p>
      )}

      {/* Form */}
      <form className="space-y-3">
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-700">
            Full Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Farmer Name"
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-transparent"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-700">
            Mobile Number
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. 9876543210"
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-transparent"
          />
        </div>

        <div className="grid md:grid-cols-3 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700">
              Village
            </label>
            <input
              type="text"
              value={village}
              onChange={(e) => setVillage(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-transparent"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700">
              District
            </label>
            <input
              type="text"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-transparent"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700">
              State
            </label>
            <input
              type="text"
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-transparent"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="********"
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-transparent"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700">
              Confirm Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="********"
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-transparent"
            />
          </div>
        </div>

        {/* OTP field (only after Sent) */}
        {otpSent && (
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700">
              OTP
            </label>
            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="Enter OTP"
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-transparent"
            />
          </div>
        )}

        {/* Buttons */}
        {!otpSent ? (
          <button
            onClick={handleSendOtp}
            disabled={loadingOtp}
            className="w-full py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loadingOtp ? "Sending OTP..." : "Send OTP"}
          </button>
        ) : (
          <button
            onClick={handleRegister}
            disabled={loadingRegister}
            className="w-full py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loadingRegister ? "Registering..." : "Verify OTP & Register"}
          </button>
        )}
      </form>

      <p className="mt-4 text-[11px] text-slate-500 text-center">
        Already have an account?{" "}
        <span
          className="text-emerald-600 font-semibold cursor-pointer"
          onClick={() => router.replace("/login")}
        >
          Login
        </span>
      </p>
    </div>
  );
}