"use client";

import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Wait until auth state is loaded
    if (loading) return;
    if (!isAuthenticated) {
      router.replace("/login");
    }
  }, [loading, isAuthenticated, router]);

  if (loading) {
    // Optional loading screen while checking localStorage
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-600 text-sm">
        Loading…
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect already triggered
    return null;
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-slate-50 to-emerald-100" />
      <div className="absolute -top-24 -left-24 h-64 w-64 bg-emerald-300/40 rounded-full blur-3xl" />
      <div className="absolute -bottom-32 -right-16 h-72 w-72 bg-violet-300/35 rounded-full blur-3xl" />
      <div className="absolute top-1/3 right-32 h-40 w-40 bg-emerald-200/30 rounded-full blur-2xl" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(187,247,208,0.3)_0,transparent_55%),radial-gradient(circle_at_bottom_right,rgba(221,214,254,0.25)_0,transparent_55%)]" />

      <div className="relative z-10 min-h-screen flex">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Navbar />
          <main className="flex-1 p-4 md:p-6 space-y-4">
            <div className="max-w-6xl mx-auto">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}