"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authApi } from "@/services/api";

export default function FarmerForgotPasswordPage() {
  const router = useRouter();

  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [otpSent, setOtpSent] = useState(false);

  const [loadingOtp, setLoadingOtp] = useState(false);
  const [loadingReset, setLoadingReset] = useState(false);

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

    if (!phone.trim()) {
      setError("Please enter your registered mobile number.");
      return;
    }

    try {
      setLoadingOtp(true);
      const res = await authApi.sendFarmerForgotOtp(phone.trim());
      setOtpSent(true);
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

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    if (!otp.trim()) {
      setError("Please enter the OTP.");
      return;
    }
    if (!newPassword || !confirmPassword) {
      setError("Please enter and confirm your new password.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New Password and Confirm Password must match.");
      return;
    }

    try {
      setLoadingReset(true);
      await authApi.resetFarmerPassword({
        phone: phone.trim(),
        otp: otp.trim(),
        newPassword: newPassword,
      });
      setSuccessMessage(
        "Password has been reset successfully. You can now login with your new password."
      );
      setOtp("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        "Failed to reset password.";
      setError(msg);
    } finally {
      setLoadingReset(false);
    }
  };

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-soft border border-slate-100 p-6 md:p-7">
      <div className="mb-4 text-center">
        <h2 className="text-xl font-bold text-emerald-800">
          Farmer – Forgot Password
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Reset your password using an OTP sent to your registered mobile
          number.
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

      <form className="space-y-3">
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-700">
            Registered Mobile Number
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. 9876543210"
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-transparent"
          />
        </div>

        {/* OTP & new password shown after OTP is sent */}
        {otpSent && (
          <>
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

            <div className="grid md:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="********"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-transparent"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">
                  Confirm New Password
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
          </>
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
            onClick={handleReset}
            disabled={loadingReset}
            className="w-full py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loadingReset ? "Resetting Password..." : "Reset Password"}
          </button>
        )}
      </form>

      <p className="mt-4 text-[11px] text-slate-500 text-center">
        Remembered your password?{" "}
        <span
          className="text-emerald-600 font-semibold cursor-pointer"
          onClick={() => router.replace("/login")}
        >
          Back to login
        </span>
      </p>
    </div>
  );
}