"use client";

import { useEffect, useState } from "react";
import Card from "@/components/Card";
import { adminApi, MarketRate } from "@/services/api";

export default function MarketValuePage() {
  const [rates, setRates] = useState<MarketRate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await adminApi.getMarketRates();
        setRates(res.data);
      } catch (err: any) {
        const msg =
          err?.response?.data?.error ||
          err?.message ||
          "Mandi rates load nahi ho paaye.";
        setError(msg);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Mandi Market Value</h1>

      {loading && <p className="text-sm text-slate-600">Loading...</p>}
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {!loading && !error && (
        <Card title="Aaj ke Rates (Latest Entries)">
          {rates.length === 0 ? (
            <p className="text-sm text-slate-600">
              Abhi tak koi mandi rate enter nahi hua.
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b">
                <tr>
                  <th className="px-3 py-2 text-left">Mandi</th>
                  <th className="px-3 py-2 text-left">Price (₹/kg)</th>
                  <th className="px-3 py-2 text-left">Type</th>
                  <th className="px-3 py-2 text-left">Date</th>
                </tr>
              </thead>
              <tbody>
                {rates.map((m) => (
                  <tr key={m.id} className="border-b last:border-0">
                    <td className="px-3 py-2">{m.mandi}</td>
                    <td className="px-3 py-2">₹{m.pricePerKg}</td>
                    <td className="px-3 py-2">{m.type}</td>
                    <td className="px-3 py-2">{m.date}</td>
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