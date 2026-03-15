"use client";

import { useEffect, useState } from "react";
import Card from "@/components/Card";
import { adminApi, MarketRate } from "@/services/api";

type FormState = {
  id?: number;
  mandi: string;
  pricePerKg: string;
  type: string;
};

export default function AdminMarketValuePage() {
  const [rates, setRates] = useState<MarketRate[]>([]);
  const [form, setForm] = useState<FormState>({
    mandi: "",
    pricePerKg: "",
    type: "Export",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadRates = async () => {
    try {
      setLoading(true);
      setError(null);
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

  useEffect(() => {
    loadRates();
  }, []);

  const handleChange = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.mandi.trim() || !form.pricePerKg) return;

    try {
      setSaving(true);
      setError(null);
      const payload: Partial<MarketRate> = {
        id: form.id,
        mandi: form.mandi.trim(),
        pricePerKg: Number(form.pricePerKg),
        type: form.type,
      };
      await adminApi.saveMarketRate(payload);
      setForm({ mandi: "", pricePerKg: "", type: "Export" });
      await loadRates();
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        "Mandi rate save nahi ho paaya.";
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (rate: MarketRate) => {
    setForm({
      id: rate.id,
      mandi: rate.mandi,
      pricePerKg: String(rate.pricePerKg),
      type: rate.type,
    });
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Is rate ko delete karna hai?")) return;
    try {
      await adminApi.deleteMarketRate(id);
      await loadRates();
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        "Delete nahi ho paaya.";
      alert(msg);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Update Market Prices</h1>

      <Card
        title="Add / Update Mandi Rate"
        subtitle="Daily mandi price (₹/kg) update karo – Sangli, Pune, Pandharpur, Tasgaon, Pimpalgaon, etc."
      >
        {error && (
          <p className="mb-2 text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 text-sm">
          <div className="grid md:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Mandi Name
              </label>
              <input
                type="text"
                value={form.mandi}
                onChange={(e) => handleChange("mandi", e.target.value)}
                placeholder="e.g. Sangli"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Price (₹/kg)
              </label>
              <input
                type="number"
                value={form.pricePerKg}
                onChange={(e) =>
                  handleChange("pricePerKg", e.target.value)
                }
                placeholder="e.g. 40"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Packing Type
              </label>
              <select
                value={form.type}
                onChange={(e) => handleChange("type", e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
              >
                <option value="Export">Export</option>
                <option value="Local">Local</option>
                <option value="Loose">Loose</option>
                <option value="Dura">Dura</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-1 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {form.id ? "Update Rate" : "Add Rate"}
          </button>
        </form>
      </Card>

      <Card title="Current Mandi Rates">
        {loading ? (
          <p className="text-sm text-slate-600">Loading...</p>
        ) : rates.length === 0 ? (
          <p className="text-sm text-slate-600">
            Abhi tak koi mandi rates nahi add hue.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="px-3 py-2 text-left">Mandi</th>
                <th className="px-3 py-2 text-left">Price (₹/kg)</th>
                <th className="px-3 py-2 text-left">Type</th>
                <th className="px-3 py-2 text-left">Date</th>
                <th className="px-3 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rates.map((m) => (
                <tr key={m.id} className="border-b last:border-0">
                  <td className="px-3 py-2">{m.mandi}</td>
                  <td className="px-3 py-2">₹{m.pricePerKg}</td>
                  <td className="px-3 py-2">{m.type}</td>
                  <td className="px-3 py-2">{m.date}</td>
                  <td className="px-3 py-2 space-x-2">
                    <button
                      className="text-xs text-blue-600 hover:underline"
                      onClick={() => handleEdit(m)}
                    >
                      Edit
                    </button>
                    <button
                      className="text-xs text-red-600 hover:underline"
                      onClick={() => handleDelete(m.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}