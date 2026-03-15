"use client";

import { useEffect, useState } from "react";
import Card from "@/components/Card";
import { useAuth } from "@/context/AuthContext";
import { farmerApi, ChhatniRecord } from "@/services/api";

type ChhatniType = "HARD" | "PICK";

function daysFromToday(dateStr: string): number {
  const d = new Date(dateStr);
  const today = new Date();
  d.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  const diff = today.getTime() - d.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export default function ChhatniPage() {
  const { user } = useAuth();
  const [records, setRecords] = useState<ChhatniRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // Form state
  const [type, setType] = useState<ChhatniType>("HARD");
  const [date, setDate] = useState<string>(
    new Date().toISOString().substring(0, 10)
  );
  const [block, setBlock] = useState("");
  const [notes, setNotes] = useState("");

  const isFarmer = user?.role === "farmer" && !!user.id;

  const loadRecords = async () => {
    if (!user?.id) {
      setError("Farmer ID missing. Please login again.");
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const res = await farmerApi.getChhatniRecords(user.id);
      setRecords(res.data);
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        "Chhatni records load nahi ho paaye.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;
    if (!date || !block.trim()) return;

    try {
      setSaving(true);
      setError(null);
      setMessage(null);
      await farmerApi.addChhatniRecord(user.id, {
        type,
        date,
        blockName: block.trim(),
        notes: notes.trim() || undefined,
      });
      setBlock("");
      setNotes("");
      setMessage("Chhatni record save ho gaya.");
      await loadRecords();
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        "Chhatni record save nahi ho paaya.";
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  // Last hard / pick chhatni nikalna
  const lastHard = records
    .filter((r) => r.type === "HARD")
    .sort((a, b) => b.date.localeCompare(a.date))[0];

  const lastPick = records
    .filter((r) => r.type === "PICK")
    .sort((a, b) => b.date.localeCompare(a.date))[0];

  const hardDays = lastHard ? daysFromToday(lastHard.date) : null;
  const pickDays = lastPick ? daysFromToday(lastPick.date) : null;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Chhatni (Pruning)</h1>

      {loading && (
        <p className="text-sm text-slate-600">Loading chhatni records...</p>
      )}
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {/* Farmer ke liye form */}
      {isFarmer && !loading && (
        <Card
          title="Chhatni Record Add Karein"
          subtitle="Hard / Pick chhatni ka record yaha save karein."
        >
          <form onSubmit={handleSubmit} className="space-y-3 text-sm">
            {message && (
              <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2">
                {message}
              </p>
            )}

            <div className="grid md:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">
                  Chhatni Type
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as ChhatniType)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                >
                  <option value="HARD">Hard Chhatni</option>
                  <option value="PICK">Pick Chhatni</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">
                  Date (Kab Chhatni Li)
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">
                  Block / Plot
                </label>
                <input
                  type="text"
                  value={block}
                  onChange={(e) => setBlock(e.target.value)}
                  placeholder="e.g. Block A"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Notes (optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                placeholder="Koi special observation, disease control, etc."
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="mt-1 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {saving ? "Saving..." : "Save Chhatni Record"}
            </button>
          </form>
        </Card>
      )}

      {/* Status cards */}
      {!loading && (
        <div className="grid md:grid-cols-3 gap-4">
          <Card title="Hard Chhatni Status">
            {lastHard ? (
              <>
                <p>Last: {lastHard.date}</p>
                {hardDays !== null && (
                  <p>{hardDays} din pehle ki gai thi.</p>
                )}
                <p>Block: {lastHard.blockName}</p>
              </>
            ) : (
              <p>Abhi tak koi Hard Chhatni record nahi hai.</p>
            )}
          </Card>

          <Card title="Pick Chhatni Status">
            {lastPick ? (
              <>
                <p>Last: {lastPick.date}</p>
                {pickDays !== null && (
                  <p>{pickDays} din pehle ki gai thi.</p>
                )}
                <p>Block: {lastPick.blockName}</p>
              </>
            ) : (
              <p>Abhi tak koi Pick Chhatni record nahi hai.</p>
            )}
          </Card>

          <Card title="Current Growth Stage">
            <p className="text-sm">
              (Future: yaha pruning se leke din/week ke hisaab se growth stage
              calculate hoga – flowering, berry set, harvesting, etc.)
            </p>
          </Card>
        </div>
      )}

      {/* History table */}
      {!loading && (
        <Card title="Chhatni History">
          {records.length === 0 ? (
            <p className="text-sm text-slate-600">
              Abhi tak koi chhatni entry nahi hai.
            </p>
          ) : (
            <table className="w-full text-xs md:text-sm">
              <thead className="bg-slate-50 border-b">
                <tr>
                  <th className="px-3 py-2 text-left">Date</th>
                  <th className="px-3 py-2 text-left">Type</th>
                  <th className="px-3 py-2 text-left">Block</th>
                  <th className="px-3 py-2 text-left">Days Ago</th>
                  <th className="px-3 py-2 text-left">Notes</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => {
                  const days = daysFromToday(r.date);
                  return (
                    <tr key={r.id} className="border-b last:border-0">
                      <td className="px-3 py-2">{r.date}</td>
                      <td className="px-3 py-2">
                        {r.type === "HARD" ? "Hard" : "Pick"}
                      </td>
                      <td className="px-3 py-2">{r.blockName}</td>
                      <td className="px-3 py-2">
                        {days === 0 ? "Today" : `${days} days ago`}
                      </td>
                      <td className="px-3 py-2 max-w-xs truncate">
                        {r.notes || "-"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </Card>
      )}
    </div>
  );
}