"use client";

import { useEffect, useState } from "react";
import Card from "@/components/Card";
import { useAuth } from "@/context/AuthContext";
import { farmerApi, DripScheduleResponse } from "@/services/api";

export default function DripPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DripScheduleResponse | null>(null);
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
        const res = await farmerApi.getDripSchedule(user.id);
        setData(res.data);
      } catch (err: any) {
        const msg =
          err?.response?.data?.error ||
          err?.message ||
          "Drip schedule load nahi ho paaya.";
        setError(msg);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user?.id]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Drip Schedule</h1>

      {loading && (
        <p className="text-sm text-slate-600">Loading drip schedule...</p>
      )}
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {!loading && !error && data && (
        <>
          <Card
            title="Aaj ka Drip"
            subtitle="Block wise irrigation & fertigation"
          >
            {data.today.length === 0 ? (
              <p className="text-sm text-slate-600">
                Aaj ke liye koi drip schedule nahi hai.
              </p>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="px-3 py-2 text-left">Block</th>
                    <th className="px-3 py-2 text-left">Start</th>
                    <th className="px-3 py-2 text-left">End</th>
                    <th className="px-3 py-2 text-left">Fertigation</th>
                  </tr>
                </thead>
                <tbody>
                  {data.today.map((s, i) => (
                    <tr key={i} className="border-b last:border-0">
                      <td className="px-3 py-2">{s.block}</td>
                      <td className="px-3 py-2">{s.startTime}</td>
                      <td className="px-3 py-2">{s.endTime}</td>
                      <td className="px-3 py-2">
                        {s.fertigation ? "Yes (Drip + Fertilizer)" : "No"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>

          <Card title="Upcoming Drip Schedule">
            {data.upcoming.length === 0 ? (
              <p className="text-sm text-slate-600">
                Aage ka drip schedule abhi set nahi hai.
              </p>
            ) : (
              <table className="w-full text-xs md:text-sm">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="px-3 py-2 text-left">Date</th>
                    <th className="px-3 py-2 text-left">Block</th>
                    <th className="px-3 py-2 text-left">Time</th>
                    <th className="px-3 py-2 text-left">Fertigation</th>
                  </tr>
                </thead>
                <tbody>
                  {data.upcoming.map((s, i) => (
                    <tr key={i} className="border-b last:border-0">
                      <td className="px-3 py-2">{s.date}</td>
                      <td className="px-3 py-2">{s.block}</td>
                      <td className="px-3 py-2">
                        {s.startTime} – {s.endTime}
                      </td>
                      <td className="px-3 py-2">
                        {s.fertigation ? "Yes" : "No"}
                      </td>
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