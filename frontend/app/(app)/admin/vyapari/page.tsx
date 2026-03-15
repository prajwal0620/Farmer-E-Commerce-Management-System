"use client";

import { useEffect, useState } from "react";
import Card from "@/components/Card";
import { adminApi, Vyapari } from "@/services/api";

type PackingType = "Export" | "Local" | "Loose" | "Dura";

export default function AdminVyapariPage() {
  const [vyaparis, setVyaparis] = useState<Vyapari[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [editId, setEditId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [packingType, setPackingType] = useState<PackingType>("Export");
  const [lastRate, setLastRate] = useState("");

  const loadVyaparis = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await adminApi.getVyapariList();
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

  useEffect(() => {
    loadVyaparis();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !location.trim()) return;

    try {
      setSaving(true);
      setError(null);
      const payload: Partial<Vyapari> = {
        id: editId || undefined,
        name: name.trim(),
        phone: phone.trim(),
        location: location.trim(),
        packingType,
        lastRate: lastRate ? Number(lastRate) : undefined,
      };
      await adminApi.saveVyapari(payload);
      setEditId(null);
      setName("");
      setPhone("");
      setLocation("");
      setPackingType("Export");
      setLastRate("");
      await loadVyaparis();
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        "Vyapari save nahi ho paaya.";
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (v: Vyapari) => {
    setEditId(v.id);
    setName(v.name);
    setPhone(v.phone);
    setLocation(v.location);
    setPackingType(v.packingType as PackingType);
    setLastRate(v.lastRate ? String(v.lastRate) : "");
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Is vyapari ko delete karna hai?")) return;
    try {
      await adminApi.deleteVyapari(id);
      await loadVyaparis();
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
      <h1 className="text-xl font-bold text-slate-900">Manage Vyapari</h1>

      <Card
        title="Add / Edit Vyapari"
        subtitle="Buyer ka naam, mobile, location, packing type aur approx last rate."
      >
        {error && (
          <p className="mb-2 text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 text-sm">
          <div className="grid md:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Vyapari / Firm Name"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Mobile
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 9876543210"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-3">
            <div className="space-y-1 md:col-span-2">
              <label className="text-xs font-medium text-slate-700">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City / Mandi (e.g. Sangli)"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Packing Type
              </label>
              <select
                value={packingType}
                onChange={(e) =>
                  setPackingType(e.target.value as PackingType)
                }
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
              >
                <option value="Export">Export</option>
                <option value="Local">Local</option>
                <option value="Loose">Loose</option>
                <option value="Dura">Dura</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700">
              Last Known Rate (₹/kg, optional)
            </label>
            <input
              type="number"
              value={lastRate}
              onChange={(e) => setLastRate(e.target.value)}
              placeholder="e.g. 40"
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-1 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {editId ? "Update Vyapari" : "Add Vyapari"}
          </button>
        </form>
      </Card>

      <Card title="Vyapari List">
        {loading ? (
          <p className="text-sm text-slate-600">Loading...</p>
        ) : vyaparis.length === 0 ? (
          <p className="text-sm text-slate-600">
            Abhi tak koi vyapari add nahi hua.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="px-3 py-2 text-left">Name</th>
                <th className="px-3 py-2 text-left">Mobile</th>
                <th className="px-3 py-2 text-left">Location</th>
                <th className="px-3 py-2 text-left">Packing</th>
                <th className="px-3 py-2 text-left">Last Rate</th>
                <th className="px-3 py-2 text-left">Actions</th>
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
                  <td className="px-3 py-2 space-x-2">
                    <button
                      className="text-xs text-blue-600 hover:underline"
                      onClick={() => handleEdit(v)}
                    >
                      Edit
                    </button>
                    <button
                      className="text-xs text-red-600 hover:underline"
                      onClick={() => handleDelete(v.id)}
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