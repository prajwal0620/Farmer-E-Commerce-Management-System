"use client";

import { useAuth } from "@/context/AuthContext";
import { BellIcon } from "@heroicons/react/24/outline";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="h-16 border-b border-slate-200 bg-gradient-to-r from-emerald-600 to-green-600 text-white flex items-center justify-between px-4 md:px-6 shadow-soft relative z-10">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-2xl bg-white/20 flex items-center justify-center text-2xl">
          🍇
        </div>
        <div>
          <div className="text-sm md:text-base font-semibold">
            Farmer E‑Commerce & Smart Farm
          </div>
          <div className="text-[11px] md:text-xs text-emerald-100">
            Weather • Drip • Spray • Pruning • Market • Buyers
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button className="relative p-2 rounded-full hover:bg-white/10">
          <BellIcon className="w-5 h-5" />
          <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-amber-400 text-[10px] flex items-center justify-center text-slate-900">
            3
          </span>
        </button>

        {user && (
          <div className="flex items-center gap-3 text-xs md:text-sm">
            <div className="text-right hidden sm:block">
              <div className="font-semibold">
                {user.name || user.phone || user.email}
              </div>
              <div className="text-emerald-100 capitalize">
                {user.role === "farmer" ? "Farmer" : "Admin"}
              </div>
            </div>
            <button
              onClick={logout}
              className="px-3 py-1.5 rounded-full bg-white text-emerald-700 text-xs font-semibold hover:bg-emerald-50 shadow-sm"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}