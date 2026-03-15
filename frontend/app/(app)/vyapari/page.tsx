"use client";

import { useEffect, useState } from "react";
import Card from "@/components/Card";
import { farmerApi, Vyapari } from "@/services/api";

export default function VyapariPage() {
  const [vyaparis, setVyaparis] = useState<Vyapari[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await farmerApi.getVyapariList();
        setVyaparis(res.data);
      } catch (err: any) {
        const msg =
          err?.response?.data?.error ||
          err?.message ||
          "Vyapari list load nahi ho paayi.";
        setError(msg);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Vyapari List</h1>

      {loading && <p className="text-sm text-slate-600">Loading...</p>}
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {!loading && !error && (
        <Card title="Vyapari (Buyers)">
          {vyaparis.length === 0 ? (
            <p className="text-sm text-slate-600">
              Abhi tak koi vyapari system me add nahi hua.
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b">
                <tr>
                  <th className="px-3 py-2 text-left">Name</th>
                  <th className="px-3 py-2 text-left">Mobile</th>
                  <th className="px-3 py-2 text-left">Location</th>
                  <th className="px-3 py-2 text-left">Packing Type</th>
                  <th className="px-3 py-2 text-left">Last Rate</th>
                </tr>
              </thead>
              <tbody>
                {vyaparis.map((v) => (
                  <tr key={v.id} className="border-b last:border-0">
                    <td className="px-3 py-2">{v.name}</td>
                    <td className="px-3 py-2">{v.phone}</td>
                    <td className="px-3 py-2">{v.location}</td>
                    <td className="px-3 py-2">{v.packingType}</td>
                    <td className="px-3 py-2">
                      {v.lastRate ? `₹${v.lastRate}` : "-"}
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