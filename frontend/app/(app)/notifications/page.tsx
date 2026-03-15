"use client";

import { useEffect, useState } from "react";
import Card from "@/components/Card";
import { useAuth } from "@/context/AuthContext";
import { farmerApi, Notification } from "@/services/api";

export default function NotificationsPage() {
  const { user } = useAuth();
  const [list, setList] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!user?.id) {
      setError("Farmer ID missing. Please login again.");
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const res = await farmerApi.getNotifications(user.id);
      setList(res.data);
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        "Notifications load nahi ho paaye.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleString(undefined, {
      dateStyle: "short",
      timeStyle: "short",
    });

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Notifications</h1>

      {loading && (
        <p className="text-sm text-slate-600">Loading notifications...</p>
      )}
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {!loading && !error && (
        <Card title="Recent Alerts">
          {list.length === 0 ? (
            <p className="text-sm text-slate-600">
              Abhi tak koi notification nahi mila.
            </p>
          ) : (
            <div className="space-y-2">
              {list.map((n) => (
                <div
                  key={n.id}
                  className="bg-white border border-slate-100 rounded-xl p-3 text-sm text-slate-700"
                >
                  <div className="flex justify-between items-center gap-2">
                    <div className="font-semibold text-slate-800">
                      {n.title || "Notification"}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {formatTime(n.createdAt)}
                    </div>
                  </div>
                  <p className="mt-1">{n.message}</p>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                    <span>
                      Channels: {n.channels?.join(", ") || "N/A"}
                    </span>
                    <span>Status: {n.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}