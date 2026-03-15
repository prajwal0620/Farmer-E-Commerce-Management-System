"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Card from "@/components/Card";
import { adminApi } from "@/services/api";

type SprayType = "fungal" | "pesticide" | "growth";

type FarmerProfile = {
  id: number;
  name: string;
  phone: string;
  village?: string;
  district?: string;
  state?: string;
  active?: boolean;
};

type DripScheduleLocal = {
  id: number;
  block: string;
  startTime: string;
  endTime: string;
  fertigation: boolean;
  effectiveFrom: string;
};

type SprayScheduleLocal = {
  id: number;
  date: string;
  block: string;
  type: SprayType;
  product: string;
  dose: string;
  waterLitres: number;
};

export default function FarmerProfilePage() {
  const params = useParams();
  const router = useRouter();
  const idParam = Array.isArray(params.id) ? params.id[0] : params.id;
  const farmerId = Number(idParam);

  const [farmer, setFarmer] = useState<FarmerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [dripSchedules, setDripSchedules] = useState<DripScheduleLocal[]>([]);
  const [spraySchedules, setSpraySchedules] = useState<SprayScheduleLocal[]>(
    []
  );

  // Drip form
  const [dripBlock, setDripBlock] = useState("");
  const [dripStart, setDripStart] = useState("06:00");
  const [dripEnd, setDripEnd] = useState("08:00");
  const [dripFertigation, setDripFertigation] = useState(false);
  const [dripFromDate, setDripFromDate] = useState(
    new Date().toISOString().substring(0, 10)
  );

  // Spray form
  const [sprayDate, setSprayDate] = useState(
    new Date().toISOString().substring(0, 10)
  );
  const [sprayBlock, setSprayBlock] = useState("");
  const [sprayType, setSprayType] = useState<SprayType>("fungal");
  const [sprayProduct, setSprayProduct] = useState("");
  const [sprayDose, setSprayDose] = useState("2 ml per litre");
  const [sprayWater, setSprayWater] = useState("200");

  useEffect(() => {
    const loadFarmer = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await adminApi.getFarmerById(farmerId);
        setFarmer(res.data as FarmerProfile);
      } catch (err: any) {
        const msg =
          err?.response?.data?.error ||
          err?.message ||
          "Farmer details load nahi ho paaye.";
        setError(msg);
      } finally {
        setLoading(false);
      }
    };
    if (!Number.isNaN(farmerId)) loadFarmer();
  }, [farmerId]);

  if (Number.isNaN(farmerId)) {
    return <p className="text-sm text-red-600">Invalid farmer ID.</p>;
  }

  // ---- DRIP ASSIGN ----
  const handleAssignDrip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dripBlock.trim()) return;

    try {
      if (!farmer) return;

      await adminApi.assignDripSchedule(farmer.id, {
        blockName: dripBlock.trim(),
        date: dripFromDate,
        startTime: dripStart,
        endTime: dripEnd,
        fertigation: dripFertigation,
      });

      const newSchedule: DripScheduleLocal = {
        id: dripSchedules.length + 1,
        block: dripBlock.trim(),
        startTime: dripStart,
        endTime: dripEnd,
        fertigation: dripFertigation,
        effectiveFrom: dripFromDate,
      };

      setDripSchedules((prev) => [...prev, newSchedule]);
      alert("Drip schedule farmer ko assign ho gaya (backend + preview).");
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        "Drip schedule assign nahi ho paaya.";
      alert(msg);
    }
  };

  // ---- SPRAY ASSIGN ----
  const handleAssignSpray = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sprayBlock.trim() || !sprayProduct.trim()) return;

    try {
      if (!farmer) return;

      await adminApi.assignSpraySchedule(farmer.id, {
        date: sprayDate,
        blockName: sprayBlock.trim(),
        type: sprayType,
        product: sprayProduct.trim(),
        dose: sprayDose.trim(),
        waterLitres: Number(sprayWater) || 0,
        note: undefined,
      });

      const newSchedule: SprayScheduleLocal = {
        id: spraySchedules.length + 1,
        date: sprayDate,
        block: sprayBlock.trim(),
        type: sprayType,
        product: sprayProduct.trim(),
        dose: sprayDose.trim(),
        waterLitres: Number(sprayWater) || 0,
      };

      setSpraySchedules((prev) => [...prev, newSchedule]);
      alert("Spray schedule farmer ko assign ho gaya (backend + preview).");
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        "Spray schedule assign nahi ho paaya.";
      alert(msg);
    }
  };

  return (
    <div className="space-y-4">
      <button
        onClick={() => router.push("/admin/farmers")}
        className="text-xs text-emerald-700 hover:underline"
      >
        ← Back to Farmers
      </button>

      {loading && (
        <p className="text-sm text-slate-600">Loading farmer details...</p>
      )}
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {!loading && !error && farmer && (
        <>
          <h1 className="text-xl font-bold text-slate-900">
            Farmer Profile &amp; Schedules
          </h1>

          <div className="grid md:grid-cols-3 gap-4">
            <Card title="Farmer Details">
              <p className="text-sm">
                <b>{farmer.name}</b>
              </p>
              <p className="text-sm">Mobile: {farmer.phone}</p>
              <p className="text-sm">
                Village: {farmer.village || "-"}
              </p>
              <p className="text-sm">
                District: {farmer.district || "-"}
              </p>
              <p className="text-sm">State: {farmer.state || "-"}</p>
            </Card>

            <Card title="Chhatni Summary">
              <p className="text-xs text-slate-600">
                Future: yaha backend se last Hard/Pick chhatni records ka
                summary aayega (chhatni_records table se).
              </p>
            </Card>

            <Card title="Contact Farmer">
              <div className="flex flex-col gap-2 text-sm">
                <a
                  href={`tel:${farmer.phone}`}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 text-center"
                >
                  Call Farmer
                </a>
                <a
                  href={`https://wa.me/${farmer.phone}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-green-500 text-white text-xs font-semibold hover:bg-green-600 text-center"
                >
                  WhatsApp Chat
                </a>
                <button
                  type="button"
                  className="px-3 py-1.5 rounded-xl bg-white text-emerald-700 text-xs font-semibold border border-emerald-500 hover:bg-emerald-50"
                >
                  Send SMS (via system)
                </button>
                <p className="text-[11px] text-slate-500">
                  SMS / WhatsApp automation ke liye backend me Fast2SMS /
                  Twilio integrate hoga.
                </p>
              </div>
            </Card>
          </div>

          {/* Assign schedules */}
          <div className="grid md:grid-cols-2 gap-4">
            <Card
              title="Assign Drip Schedule"
              subtitle="Chhatni / growth stage ke hisaab se drip timing set karein."
            >
              <form
                onSubmit={handleAssignDrip}
                className="space-y-2 text-sm"
              >
                <div className="grid md:grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">
                      Block / Plot
                    </label>
                    <input
                      type="text"
                      value={dripBlock}
                      onChange={(e) => setDripBlock(e.target.value)}
                      placeholder="e.g. Block A"
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">
                      Effective From
                    </label>
                    <input
                      type="date"
                      value={dripFromDate}
                      onChange={(e) => setDripFromDate(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">
                      Start Time
                    </label>
                    <input
                      type="time"
                      value={dripStart}
                      onChange={(e) => setDripStart(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">
                      End Time
                    </label>
                    <input
                      type="time"
                      value={dripEnd}
                      onChange={(e) => setDripEnd(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    id="fertigation"
                    type="checkbox"
                    checked={dripFertigation}
                    onChange={(e) => setDripFertigation(e.target.checked)}
                    className="h-3 w-3 rounded border-slate-300 text-emerald-600"
                  />
                  <label
                    htmlFor="fertigation"
                    className="text-xs text-slate-700 select-none"
                  >
                    Fertigation (Drip + Fertilizer)
                  </label>
                </div>

                <button
                  type="submit"
                  className="mt-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 shadow-sm"
                >
                  Assign Drip Schedule
                </button>
              </form>
            </Card>

            <Card
              title="Assign Spray Schedule"
              subtitle="Chhatni + weather ke hisaab se spray plan karein."
            >
              <form
                onSubmit={handleAssignSpray}
                className="space-y-2 text-sm"
              >
                <div className="grid md:grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">
                      Date
                    </label>
                    <input
                      type="date"
                      value={sprayDate}
                      onChange={(e) => setSprayDate(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">
                      Block / Plot
                    </label>
                    <input
                      type="text"
                      value={sprayBlock}
                      onChange={(e) => setSprayBlock(e.target.value)}
                      placeholder="e.g. Block B"
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">
                      Spray Type
                    </label>
                    <select
                      value={sprayType}
                      onChange={(e) =>
                        setSprayType(e.target.value as SprayType)
                      }
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                    >
                      <option value="fungal">Fungal</option>
                      <option value="pesticide">Pesticide</option>
                      <option value="growth">Growth</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">
                      Product Name
                    </label>
                    <input
                      type="text"
                      value={sprayProduct}
                      onChange={(e) => setSprayProduct(e.target.value)}
                      placeholder="e.g. Fungal Shield"
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">
                      Dose
                    </label>
                    <input
                      type="text"
                      value={sprayDose}
                      onChange={(e) => setSprayDose(e.target.value)}
                      placeholder="2 ml per litre"
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">
                      Water (Litres)
                    </label>
                    <input
                      type="number"
                      value={sprayWater}
                      onChange={(e) => setSprayWater(e.target.value)}
                      placeholder="200"
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 shadow-sm"
                >
                  Assign Spray Schedule
                </button>
              </form>
            </Card>
          </div>

          {/* Preview tables */}
          <div className="grid md:grid-cols-2 gap-4">
            <Card title="Assigned Drip Schedules (Preview)">
              {dripSchedules.length === 0 ? (
                <p className="text-sm text-slate-600">
                  Abhi tak koi drip schedule preview nahi hai.
                </p>
              ) : (
                <table className="w-full text-xs md:text-sm">
                  <thead className="bg-slate-50 border-b">
                    <tr>
                      <th className="px-3 py-2 text-left">Effective From</th>
                      <th className="px-3 py-2 text-left">Block</th>
                      <th className="px-3 py-2 text-left">Time</th>
                      <th className="px-3 py-2 text-left">Fertigation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dripSchedules.map((d) => (
                      <tr key={d.id} className="border-b last:border-0">
                        <td className="px-3 py-2">{d.effectiveFrom}</td>
                        <td className="px-3 py-2">{d.block}</td>
                        <td className="px-3 py-2">
                          {d.startTime} – {d.endTime}
                        </td>
                        <td className="px-3 py-2">
                          {d.fertigation ? "Yes" : "No"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Card>

            <Card title="Assigned Spray Schedules (Preview)">
              {spraySchedules.length === 0 ? (
                <p className="text-sm text-slate-600">
                  Abhi tak koi spray schedule preview nahi hai.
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
                      <th className="px-3 py-2 text-left">Water</th>
                    </tr>
                  </thead>
                  <tbody>
                    {spraySchedules.map((s) => (
                      <tr key={s.id} className="border-b last:border-0">
                        <td className="px-3 py-2">{s.date}</td>
                        <td className="px-3 py-2">{s.block}</td>
                        <td className="px-3 py-2 capitalize">
                          {s.type}
                        </td>
                        <td className="px-3 py-2">{s.product}</td>
                        <td className="px-3 py-2">{s.dose}</td>
                        <td className="px-3 py-2">{s.waterLitres} L</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}