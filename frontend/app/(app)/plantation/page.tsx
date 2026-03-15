"use client";

import { useEffect, useState } from "react";
import Card from "@/components/Card";
import { useAuth } from "@/context/AuthContext";
import { farmerApi, PlantationRecord } from "@/services/api";

function daysFromToday(dateStr: string): number {
  const d = new Date(dateStr);
  const today = new Date();
  d.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  const diff = today.getTime() - d.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

function weeksFromToday(dateStr: string): number {
  const days = daysFromToday(dateStr);
  return Math.max(1, Math.floor(days / 7) + 1);
}

function getGrowthStage(week: number): string {
  if (week <= 2) return "Establishment (Week 1–2)";
  if (week <= 4) return "Early Growth (Week 3–4)";
  if (week <= 8) return "Vine Development (Week 5–8)";
  if (week <= 12) return "Canopy Management (Week 9–12)";
  return "Mature Vine / Bearing Stage";
}

export default function PlantationPage() {
  const { user } = useAuth();
  const [records, setRecords] = useState<PlantationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // Form state
  const [date, setDate] = useState<string>(
    new Date().toISOString().substring(0, 10)
  );
  const [block, setBlock] = useState("");
  const [variety, setVariety] = useState("");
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
      const res = await farmerApi.getPlantationRecords(user.id);
      setRecords(res.data);
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        "Plantation records load nahi ho paaye.";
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
      await farmerApi.addPlantation(user.id, {
        plantingDate: date,
        blockName: block.trim(),
        variety: variety.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      setBlock("");
      setVariety("");
      setNotes("");
      setMessage("Lagan record save ho gaya.");
      await loadRecords();
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        "Lagan record save nahi ho paaya.";
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const latest = records[0]; // list already desc by date from backend
  const currentWeek = latest ? weeksFromToday(latest.plantingDate) : null;
  const currentStage =
    latest && currentWeek ? getGrowthStage(currentWeek) : null;
  const daysSince = latest ? daysFromToday(latest.plantingDate) : null;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">
        New Plantation / Lagan
      </h1>

      {loading && (
        <p className="text-sm text-slate-600">Loading plantation records...</p>
      )}
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {/* Farmer form */}
      {isFarmer && !loading && (
        <Card
          title="Nayi Lagan Add Karein"
          subtitle="Kab lagan kiye, kis block me, kaunsi variety – yaha record rakhen."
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
                  Lagan Date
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
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">
                  Variety (optional)
                </label>
                <input
                  type="text"
                  value={variety}
                  onChange={(e) => setVariety(e.target.value)}
                  placeholder="e.g. Thompson Seedless"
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
                placeholder="Soil prep, rootstock details, spacing, etc."
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="mt-1 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {saving ? "Saving..." : "Save Lagan Record"}
            </button>
          </form>
        </Card>
      )}

      {/* Status cards */}
      {!loading && (
        <div className="grid md:grid-cols-3 gap-4">
          <Card title="Last Lagan Details">
            {latest ? (
              <>
                <p>Last Lagan Date: {latest.plantingDate}</p>
                {daysSince !== null && (
                  <p>{daysSince} din pehle lagan ki gai thi.</p>
                )}
                <p>Block: {latest.blockName}</p>
                {latest.variety && <p>Variety: {latest.variety}</p>}
              </>
            ) : (
              <p>Abhi tak koi lagan record nahi hai.</p>
            )}
          </Card>

          <Card title="Current Week &amp; Growth Stage">
            {latest && currentWeek && currentStage ? (
              <>
                <p>Current Week (from lagan): Week {currentWeek}</p>
                <p>Stage: {currentStage}</p>
              </>
            ) : (
              <p>Lagan record add karne ke baad stage calculate hoga.</p>
            )}
          </Card>

          <Card title="Aaj ka Suggestion">
            {currentWeek ? (
              <>
                {currentWeek <= 2 && (
                  <p>
                    Establishment phase: regular light irrigation, soil
                    moisture check, basic protection spray.
                  </p>
                )}
                {currentWeek > 2 && currentWeek <= 4 && (
                  <p>
                    Early growth: nutrient management start, weed control,
                    plant health monitoring.
                  </p>
                )}
                {currentWeek > 4 && currentWeek <= 8 && (
                  <p>
                    Vine development: support structure check, training,
                    canopy management.
                  </p>
                )}
                {currentWeek > 8 && (
                  <p>
                    Advanced stage: disease scouting, balanced irrigation,
                    pruning/spray as per schedule.
                  </p>
                )}
              </>
            ) : (
              <p>Lagan date ke bina suggestion exact nahi diya ja sakta.</p>
            )}
          </Card>
        </div>
      )}

      {/* History */}
      {!loading && (
        <Card title="Lagan History">
          {records.length === 0 ? (
            <p className="text-sm text-slate-600">
              Abhi tak koi lagan entry nahi hai.
            </p>
          ) : (
            <table className="w-full text-xs md:text-sm">
              <thead className="bg-slate-50 border-b">
                <tr>
                  <th className="px-3 py-2 text-left">Date</th>
                  <th className="px-3 py-2 text-left">Block</th>
                  <th className="px-3 py-2 text-left">Variety</th>
                  <th className="px-3 py-2 text-left">Week</th>
                  <th className="px-3 py-2 text-left">Days Ago</th>
                  <th className="px-3 py-2 text-left">Notes</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => {
                  const days = daysFromToday(r.plantingDate);
                  const week = weeksFromToday(r.plantingDate);
                  return (
                    <tr key={r.id} className="border-b last:border-0">
                      <td className="px-3 py-2">{r.plantingDate}</td>
                      <td className="px-3 py-2">{r.blockName}</td>
                      <td className="px-3 py-2">
                        {r.variety || "-"}
                      </td>
                      <td className="px-3 py-2">Week {week}</td>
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