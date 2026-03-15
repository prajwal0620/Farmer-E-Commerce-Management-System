"use client";

import { useEffect, useState } from "react";
import Card from "@/components/Card";
import { adminApi, Notification } from "@/services/api";

type Channel = "SMS" | "WhatsApp" | "Push" | "InApp";
type TargetType = "ALL_FARMERS" | "FARMER_PHONE" | "GRADE";

export default function AdminNotificationsPage() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [channels, setChannels] = useState<Channel[]>(["SMS"]);
  const [targetType, setTargetType] = useState<TargetType>("ALL_FARMERS");
  const [targetValue, setTargetValue] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [list, setList] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const toggleChannel = (ch: Channel) => {
    setChannels((prev) =>
      prev.includes(ch) ? prev.filter((c) => c !== ch) : [...prev, ch]
    );
  };

  const loadNotifications = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await adminApi.getNotifications();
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
    loadNotifications();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!message.trim()) {
      setError("Notification message zaroori hai.");
      return;
    }
    if (channels.length === 0) {
      setError("Kam se kam ek channel select karein.");
      return;
    }
    if (
      (targetType === "FARMER_PHONE" || targetType === "GRADE") &&
      !targetValue.trim()
    ) {
      setError("Is target type ke liye value fill karna zaroori hai.");
      return;
    }

    try {
      setSending(true);
      const payload: Partial<Notification> = {
        title: title.trim() || undefined,
        message: message.trim(),
        channels,
        targetType,
        targetValue: targetValue.trim() || undefined,
        status: "Queued",
      };
      await adminApi.saveNotification(payload);
      setTitle("");
      setMessage("");
      setChannels(["SMS"]);
      setTargetType("ALL_FARMERS");
      setTargetValue("");
      await loadNotifications();
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        "Notification bhejne me error aaya.";
      setError(msg);
    } finally {
      setSending(false);
    }
  };

  const renderTarget = (n: Notification) => {
    switch (n.targetType) {
      case "ALL_FARMERS":
        return "All Farmers";
      case "FARMER_PHONE":
        return `Farmer: ${n.targetValue || "-"}`;
      case "GRADE":
        return `Grade ${n.targetValue || "-"}`;
      default:
        return "-";
    }
  };

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleString(undefined, {
      dateStyle: "short",
      timeStyle: "short",
    });

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Admin Notifications</h1>

      <Card
        title="Notification System"
        subtitle="Rain, wind, mandi rate, schedule reminders – sab farmers ko SMS/WhatsApp/Push se bhejo."
      >
        <ul className="text-xs text-slate-700 list-disc list-inside space-y-1">
          <li>
            <b>Channels:</b> SMS (Fast2SMS/Msg91), WhatsApp (Twilio), Push
            (Firebase), In‑App.
          </li>
          <li>
            <b>Targets:</b> All farmers, specific farmer (mobile), ya sirf Grade
            A/B/C wale farmers.
          </li>
        </ul>
      </Card>

      <Card
        title="New Notification Bhejein"
        subtitle="Weather alert, spray avoid message, mandi rate update, custom instruction."
      >
        {error && (
          <p className="mb-2 text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 text-sm">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700">
              Title (optional)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. High Wind Alert, Mandi Rate Update"
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700">
              Message
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              placeholder="Notification message yaha likhein."
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            />
          </div>

          {/* Channels */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700">
              Channels
            </label>
            <div className="flex flex-wrap gap-2 text-xs">
              {(["SMS", "WhatsApp", "Push", "InApp"] as Channel[]).map(
                (ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => toggleChannel(ch)}
                    className={`px-3 py-1 rounded-full border text-xs font-semibold ${
                      channels.includes(ch)
                        ? "bg-emerald-600 border-emerald-600 text-white"
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {ch}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Target */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700">
              Target Farmers
            </label>
            <div className="grid md:grid-cols-3 gap-2">
              <select
                value={targetType}
                onChange={(e) =>
                  setTargetType(e.target.value as TargetType)
                }
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
              >
                <option value="ALL_FARMERS">All Farmers</option>
                <option value="FARMER_PHONE">
                  Specific Farmer (Mobile)
                </option>
                <option value="GRADE">By Grade (A/B/C)</option>
              </select>

              {targetType === "FARMER_PHONE" && (
                <input
                  type="tel"
                  value={targetValue}
                  onChange={(e) => setTargetValue(e.target.value)}
                  placeholder="Farmer mobile number"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                />
              )}

              {targetType === "GRADE" && (
                <select
                  value={targetValue}
                  onChange={(e) => setTargetValue(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                >
                  <option value="">Select Grade</option>
                  <option value="A">Grade A</option>
                  <option value="B">Grade B</option>
                  <option value="C">Grade C</option>
                </select>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={sending}
            className="mt-2 px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {sending ? "Sending..." : "Send Notification"}
          </button>
        </form>
      </Card>

      {/* Recent notifications */}
      <Card title="Recent Notifications">
        {loading ? (
          <p className="text-sm text-slate-600">Loading...</p>
        ) : list.length === 0 ? (
          <p className="text-sm text-slate-600">
            Abhi tak koi notification send nahi hua.
          </p>
        ) : (
          <table className="w-full text-xs md:text-sm">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="px-3 py-2 text-left">Time</th>
                <th className="px-3 py-2 text-left">Title</th>
                <th className="px-3 py-2 text-left">Message</th>
                <th className="px-3 py-2 text-left">Channels</th>
                <th className="px-3 py-2 text-left">Target</th>
                <th className="px-3 py-2 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {list.map((n) => (
                <tr key={n.id} className="border-b last:border-0">
                  <td className="px-3 py-2 whitespace-nowrap">
                    {formatTime(n.createdAt)}
                  </td>
                  <td className="px-3 py-2">
                    {n.title || (
                      <span className="text-slate-400">No Title</span>
                    )}
                  </td>
                  <td className="px-3 py-2 max-w-xs truncate">
                    {n.message}
                  </td>
                  <td className="px-3 py-2">
                    {n.channels?.join(", ") || "-"}
                  </td>
                  <td className="px-3 py-2">{renderTarget(n)}</td>
                  <td className="px-3 py-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        n.status === "Queued"
                          ? "bg-amber-100 text-amber-700"
                          : n.status === "Sent"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {n.status}
                    </span>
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