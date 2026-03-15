"use client";

import { useEffect, useState } from "react";
import Card from "@/components/Card";
import { adminApi } from "@/services/api";
import Link from "next/link";

interface FarmerRow {
  id: number;
  name: string;
  phone: string;
  village?: string;
  district?: string;
  state?: string;
}

export default function AdminFarmersPage() {
  const [farmers, setFarmers] = useState<FarmerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await adminApi.getFarmers();
        // backend Farmer entity: name, phone, village, district, state etc.
        setFarmers(res.data as FarmerRow[]);
      } catch (err: any) {
        const msg =
          err?.response?.data?.error ||
          err?.message ||
          "Farmers list load nahi ho paayi.";
        setError(msg);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Manage Farmers</h1>

      <Card title="Farmer Registration Source">
        <p className="text-xs text-slate-600">
          Saare farmers yaha auto aayenge jo frontend se{" "}
          <b>Farmer Registration</b> (mobile + password + OTP) form se register
          hote hain. Backend me <code>farmer</code> table se data fetch ho raha
          hai.
        </p>
      </Card>

      {loading && (
        <p className="text-sm text-slate-600">Loading farmers...</p>
      )}
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {!loading && !error && (
        <Card title="Farmers List">
          {farmers.length === 0 ? (
            <p className="text-sm text-slate-600">
              Abhi tak koi farmer register nahi hua.
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b">
                <tr>
                  <th className="px-3 py-2 text-left">Name</th>
                  <th className="px-3 py-2 text-left">Phone</th>
                  <th className="px-3 py-2 text-left">Village</th>
                  <th className="px-3 py-2 text-left">District</th>
                  <th className="px-3 py-2 text-left">State</th>
                  <th className="px-3 py-2 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {farmers.map((f) => (
                  <tr key={f.id} className="border-b last:border-0">
                    <td className="px-3 py-2">{f.name}</td>
                    <td className="px-3 py-2">{f.phone}</td>
                    <td className="px-3 py-2">{f.village || "-"}</td>
                    <td className="px-3 py-2">{f.district || "-"}</td>
                    <td className="px-3 py-2">{f.state || "-"}</td>
                    <td className="px-3 py-2">
                      <Link
                        href={`/admin/farmers/${f.id}`}
                        className="text-xs text-emerald-700 font-semibold hover:underline"
                      >
                        View Profile / Schedules
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      )}
    </div>
  );
}