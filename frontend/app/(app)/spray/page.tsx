"use client";

import { useEffect, useState } from "react";
import Card from "@/components/Card";
import { useAuth } from "@/context/AuthContext";
import { farmerApi, SprayItem } from "@/services/api";

type SpraySummaryMode = "last" | "next";

export default function SprayPage() {
  const { user } = useAuth();
  const [last, setLast] = useState<SprayItem | undefined>();
  const [today, setToday] = useState<SprayItem[]>([]);
  const [next, setNext] = useState<SprayItem | undefined>();
  const [future, setFuture] = useState<SprayItem[]>([]);
  const [past, setPast] = useState<SprayItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!user?.id) {
        setError("Farmer ID missing. Login dobara karein.");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError(null);
        const res = await farmerApi.getSpraySchedule(user.id);
        const data = res.data;
        setLast(data.last);
        setToday(data.today || []);
        setNext(data.next);
        setFuture(data.future || []);
        setPast(data.past || []);
      } catch (err: any) {
        const msg =
          err?.response?.data?.error ||
          err?.message ||
          "Spray schedule load nahi ho paaya.";
        setError(msg);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user?.id]);

  const todayStr = new Date().toISOString().substring(0, 10);

  const diffDays = (from: string, to: string) => {
    const d1 = new Date(from);
    const d2 = new Date(to);
    d1.setHours(0, 0, 0, 0);
    d2.setHours(0, 0, 0, 0);
    return Math.round((d2.getTime() - d1.getTime()) / (1000 * 3600 * 24));
  };

  const lastDiff = last ? diffDays(last.date, todayStr) : null;
  const nextDiff = next ? diffDays(todayStr, next.date) : null;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Spray Schedule</h1>

      {loading && (
        <p className="text-sm text-slate-600">Loading spray schedule...</p>
      )}
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {!loading && !error && (
        <>
          <div className="grid md:grid-cols-3 gap-4">
            <Card title="Last Spray">
              {last ? (
                <SpraySummary rec={last} extra={lastDiff} mode="last" />
              ) : (
                <p className="text-sm text-slate-600">
                  Abhi tak koi previous spray record nahi mila.
                </p>
              )}
            </Card>

            <Card title="Aaj ka Spray">
              {today.length > 0 ? (
                <div className="space-y-2 text-sm">
                  {today.map((s, i) => (
                    <SpraySmall key={i} rec={s} />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-600">
                  Aaj ke liye koi spray plan nahi hai.
                </p>
              )}
            </Card>

            <Card title="Next Spray">
              {next ? (
                <SpraySummary rec={next} extra={nextDiff} mode="next" />
              ) : (
                <p className="text-sm text-slate-600">
                  Aage ka koi spray schedule nahi milea.
                </p>
              )}
            </Card>
          </div>

          <Card title="Upcoming Spray Schedule">
            {future.length === 0 && today.length === 0 ? (
              <p className="text-sm text-slate-600">
                Aaj aur aage ke liye koi spray schedule nahi hai.
              </p>
            ) : (
              <table className="w-full text-xs md:text-sm">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="px-3 py-2 text-left">Date</th>
                    <th className="px-3 py-2 text-left">Block</th>
                    <th className="px-3 py-2 text-left">Type</th>
                    <th className="px-3 py-2 text-left">Product</th>
                    <th className="px-3 py-2 text-left">Dose</th>
                    <th className="px-3 py-2 text-left">Water (L)</th>
                  </tr>
                </thead>
                <tbody>
                  {[...today, ...future].map((s, i) => (
                    <tr key={i} className="border-b last:border-0">
                      <td className="px-3 py-2">{s.date}</td>
                      <td className="px-3 py-2">{s.block}</td>
                      <td className="px-3 py-2 capitalize">{s.type}</td>
                      <td className="px-3 py-2">{s.product}</td>
                      <td className="px-3 py-2">{s.dose}</td>
                      <td className="px-3 py-2">{s.waterLitres}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>

          <Card title="Past Spray History">
            {past.length === 0 ? (
              <p className="text-sm text-slate-600">
                Abhi tak koi previous spray record nahi hai.
              </p>
            ) : (
              <table className="w-full text-xs md:text-sm">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="px-3 py-2 text-left">Date</th>
                    <th className="px-3 py-2 text-left">Block</th>
                    <th className="px-3 py-2 text-left">Type</th>
                    <th className="px-3 py-2 text-left">Product</th>
                    <th className="px-3 py-2 text-left">Dose</th>
                    <th className="px-3 py-2 text-left">Water (L)</th>
                  </tr>
                </thead>
                <tbody>
                  {past.map((s, i) => (
                    <tr key={i} className="border-b last:border-0">
                      <td className="px-3 py-2">{s.date}</td>
                      <td className="px-3 py-2">{s.block}</td>
                      <td className="px-3 py-2 capitalize">{s.type}</td>
                      <td className="px-3 py-2">{s.product}</td>
                      <td className="px-3 py-2">{s.dose}</td>
                      <td className="px-3 py-2">{s.waterLitres}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </>
      )}
    </div>
  );
}

function SpraySmall({ rec }: { rec: SprayItem }) {
  return (
    <div className="border border-slate-100 rounded-xl p-2 bg-slate-50">
      <p>
        Block: <b>{rec.block}</b>
      </p>
      <p className="capitalize">Type: {rec.type}</p>
      <p>Product: {rec.product}</p>
      <p>
        Dose: {rec.dose} • Pani: {rec.waterLitres} L
      </p>
    </div>
  );
}

function SpraySummary({
  rec,
  extra,
  mode,
}: {
  rec: SprayItem;
  extra: number | null;
  mode: SpraySummaryMode;
}) {
  return (
    <div className="text-sm space-y-1">
      <p>
        Date: <b>{rec.date}</b>
      </p>
      <p>
        Block: <b>{rec.block}</b>
      </p>
      <p className="capitalize">Type: {rec.type}</p>
      <p>Product: {rec.product}</p>
      <p>
        Dose: {rec.dose} • Pani: {rec.waterLitres} L
      </p>
      {extra !== null && (
        <p className="text-emerald-700 text-xs mt-1">
          {mode === "last"
            ? `Last spray ${extra} din pehle hua tha.`
            : `Next spray ${extra} din baad due hai.`}
        </p>
      )}
    </div>
  );
}