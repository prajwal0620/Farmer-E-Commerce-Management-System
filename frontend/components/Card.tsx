"use client";

import { ReactNode } from "react";

export default function Card({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-slate-100 shadow-soft p-4 md:p-5">
      <div className="mb-2">
        <h2 className="text-sm font-semibold text-slate-800">{title}</h2>
        {subtitle && (
          <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
        )}
      </div>
      <div className="text-sm text-slate-700">{children}</div>
    </div>
  );
}