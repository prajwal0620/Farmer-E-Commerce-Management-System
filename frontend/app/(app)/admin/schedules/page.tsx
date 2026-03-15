"use client";

import { useEffect, useState } from "react";
import Card from "@/components/Card";
import { adminApi } from "@/services/api";

type DripTemplate = {
  id: number;
  name: string;
  hoursPerDay: number;
  fertigation: boolean;
  note?: string;
};

type SprayType = "fungal" | "pesticide" | "growth";

type SprayTemplate = {
  id: number;
  name: string;
  type: SprayType;
  dose: string;
  waterLitres: number;
  intervalDays: number;
  note?: string;
};

type FarmerOption = {
  id: number;
  name: string;
};

type AssignmentType = "drip" | "spray";

type TemplateAssignment = {
  id: number;
  type: AssignmentType;
  farmerId: number;
  farmerName: string;
  templateName: string;
  startDate: string;
  block: string;
};

// Helper: add hours to a "HH:mm" time string
function addHoursToTime(start: string, hours: number): string {
  const [h, m] = start.split(":").map((x) => parseInt(x, 10));
  const newH = (h + hours) % 24;
  return `${newH.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
}

export default function AdminSchedulesPage() {
  // ===== DRIP TEMPLATE STATE =====
  const [dripTemplates, setDripTemplates] = useState<DripTemplate[]>([]);
  const [dripName, setDripName] = useState("");
  const [dripHours, setDripHours] = useState("2");
  const [dripFertigation, setDripFertigation] = useState(false);
  const [dripNote, setDripNote] = useState("");

  // ===== SPRAY TEMPLATE STATE =====
  const [sprayTemplates, setSprayTemplates] = useState<SprayTemplate[]>([]);
  const [sprayName, setSprayName] = useState("");
  const [sprayType, setSprayType] = useState<SprayType>("fungal");
  const [sprayDose, setSprayDose] = useState("2 ml per litre");
  const [sprayWater, setSprayWater] = useState("200");
  const [sprayInterval, setSprayInterval] = useState("7");
  const [sprayNote, setSprayNote] = useState("");

  // ===== FARMERS (backend se) =====
  const [farmers, setFarmers] = useState<FarmerOption[]>([]);
  const [loadingFarmers, setLoadingFarmers] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ===== ASSIGNMENT STATE =====
  const [assignments, setAssignments] = useState<TemplateAssignment[]>([]);

  const [assignFarmerId, setAssignFarmerId] = useState<string>("");
  const [assignType, setAssignType] = useState<AssignmentType>("drip");
  const [assignTemplateName, setAssignTemplateName] = useState<string>("");
  const [assignStartDate, setAssignStartDate] = useState(
    new Date().toISOString().substring(0, 10)
  );
  const [assignBlock, setAssignBlock] = useState("");

  // ===== LOAD FARMERS FROM BACKEND =====
  useEffect(() => {
    const loadFarmers = async () => {
      try {
        setLoadingFarmers(true);
        setError(null);
        const res = await adminApi.getFarmers();
        const data = (res.data || []) as any[];
        const mapped: FarmerOption[] = data.map((f) => ({
          id: f.id,
          name: f.name || f.phone || `Farmer ${f.id}`,
        }));
        setFarmers(mapped);
        if (mapped.length > 0) {
          setAssignFarmerId(mapped[0].id.toString());
        }
      } catch (err: any) {
        const msg =
          err?.response?.data?.error ||
          err?.message ||
          "Farmers list load nahi ho paayi.";
        setError(msg);
      } finally {
        setLoadingFarmers(false);
      }
    };
    loadFarmers();
  }, []);

  // ===== DRIP TEMPLATE SUBMIT =====
  const handleAddDripTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dripName.trim()) return;

    const template: DripTemplate = {
      id: dripTemplates.length + 1,
      name: dripName.trim(),
      hoursPerDay: Number(dripHours) || 0,
      fertigation: dripFertigation,
      note: dripNote.trim() || undefined,
    };

    setDripTemplates((prev) => [...prev, template]);

    alert("Drip template save ho gaya (frontend only).");
    setDripName("");
    setDripHours("2");
    setDripFertigation(false);
    setDripNote("");
    // TODO (backend):
    // POST /api/admin/drip-templates
  };

  // ===== SPRAY TEMPLATE SUBMIT =====
  const handleAddSprayTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sprayName.trim()) return;

    const template: SprayTemplate = {
      id: sprayTemplates.length + 1,
      name: sprayName.trim(),
      type: sprayType,
      dose: sprayDose.trim(),
      waterLitres: Number(sprayWater) || 0,
      intervalDays: Number(sprayInterval) || 0,
      note: sprayNote.trim() || undefined,
    };

    setSprayTemplates((prev) => [...prev, template]);

    alert("Spray template save ho gaya (frontend only).");
    setSprayName("");
    setSprayType("fungal");
    setSprayDose("2 ml per litre");
    setSprayWater("200");
    setSprayInterval("7");
    setSprayNote("");
    // TODO (backend):
    // POST /api/admin/spray-templates
  };

  // Type change hone pe availableTemplates
  const availableTemplates =
    assignType === "drip" ? dripTemplates : sprayTemplates;

  // ===== ASSIGN TEMPLATE TO FARMER (with backend integration) =====
  const handleAssignTemplate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!assignFarmerId || !assignTemplateName || !assignBlock.trim()) {
      alert("Farmer, template aur block zaroori hai.");
      return;
    }

    const farmer = farmers.find(
      (f) => f.id === Number(assignFarmerId)
    );
    if (!farmer) {
      alert("Farmer not found");
      return;
    }

    const template =
      assignType === "drip"
        ? dripTemplates.find((t) => t.name === assignTemplateName)
        : sprayTemplates.find((t) => t.name === assignTemplateName);

    if (!template) {
      alert("Template not found. Pehle template create karein.");
      return;
    }

    try {
      setError(null);

      if (assignType === "drip") {
        const dripTemplate = template as DripTemplate;
        // Example logic: start 06:00, end = start + hoursPerDay
        const startTime = "06:00";
        const endTime = addHoursToTime(startTime, dripTemplate.hoursPerDay);

        await adminApi.assignDripSchedule(farmer.id, {
          blockName: assignBlock.trim(),
          date: assignStartDate,
          startTime,
          endTime,
          fertigation: dripTemplate.fertigation,
        });
      } else {
        const sprayTemplate = template as SprayTemplate;
        await adminApi.assignSpraySchedule(farmer.id, {
          date: assignStartDate,
          blockName: assignBlock.trim(),
          type: sprayTemplate.type,
          product: sprayTemplate.name, // template name ko product name mana
          dose: sprayTemplate.dose,
          waterLitres: sprayTemplate.waterLitres,
        });
      }

      const assignment: TemplateAssignment = {
        id: assignments.length + 1,
        type: assignType,
        farmerId: farmer.id,
        farmerName: farmer.name,
        templateName: assignTemplateName,
        startDate: assignStartDate,
        block: assignBlock.trim(),
      };

      setAssignments((prev) => [...prev, assignment]);

      alert(
        `${assignType.toUpperCase()} template "${assignTemplateName}" farmer ${
          farmer.name
        } ko assign ho gaya (backend + frontend preview).`
      );

      setAssignBlock("");
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        "Template assign nahi ho paaya.";
      alert(msg);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">
        Admin – Global Schedules &amp; Templates
      </h1>

      <Card title="Kaam ka flow">
        <ol className="text-xs text-slate-700 list-decimal list-inside space-y-1">
          <li>
            Pehle <b>Drip / Spray templates</b> banao – jaise
            &quot;Hard chhatni ke baad ka spray&quot;, &quot;Summer drip 2
            ghante&quot;.
          </li>
          <li>
            Phir &quot;Assign Template to Farmer&quot; se kisi bhi farmer ko ye
            template de do (block + date ke saath).
          </li>
          <li>
            Backend me ye hi data <code>drip_schedule</code> /
            <code>spray_schedule</code> me store ho kar farmer ke Drip/Spray
            pages par dikh raha hai.
          </li>
        </ol>
      </Card>

      {/* TEMPLATE CREATION FORMS */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* DRIP TEMPLATE FORM */}
        <Card
          title="Drip Template Banao"
          subtitle="e.g. 'Summer Morning Drip – 2 ghante, fertigation yes/no'"
        >
          <form
            onSubmit={handleAddDripTemplate}
            className="space-y-2 text-sm"
          >
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Template Name
              </label>
              <input
                type="text"
                value={dripName}
                onChange={(e) => setDripName(e.target.value)}
                placeholder="e.g. Hard Chhatni ke baad ka Drip"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">
                  Kitne ghante per din
                </label>
                <input
                  type="number"
                  value={dripHours}
                  onChange={(e) => setDripHours(e.target.value)}
                  placeholder="2"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                />
              </div>
              <div className="flex items-center gap-2 pt-5">
                <input
                  id="dripFert"
                  type="checkbox"
                  checked={dripFertigation}
                  onChange={(e) => setDripFertigation(e.target.checked)}
                  className="h-3 w-3 rounded border-slate-300 text-emerald-600"
                />
                <label
                  htmlFor="dripFert"
                  className="text-xs text-slate-700 select-none"
                >
                  Fertigation (Drip + Fertilizer)
                </label>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Notes (optional)
              </label>
              <textarea
                value={dripNote}
                onChange={(e) => setDripNote(e.target.value)}
                rows={2}
                placeholder="Kab use karna – e.g. Hard chhatni ke 7 din baad, summer me, etc."
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
              />
            </div>

            <button
              type="submit"
              className="mt-1 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 shadow-sm"
            >
              Save Drip Template
            </button>
          </form>
        </Card>

        {/* SPRAY TEMPLATE FORM */}
        <Card
          title="Spray Template Banao"
          subtitle="e.g. 'Downy mildew control – 2 ml/L, 200L, every 7 days'"
        >
          <form
            onSubmit={handleAddSprayTemplate}
            className="space-y-2 text-sm"
          >
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Template Name
              </label>
              <input
                type="text"
                value={sprayName}
                onChange={(e) => setSprayName(e.target.value)}
                placeholder="e.g. Hard chhatni ke baad wala Fungal spray"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
              />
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
                  Dose (per litre)
                </label>
                <input
                  type="text"
                  value={sprayDose}
                  onChange={(e) => setSprayDose(e.target.value)}
                  placeholder="e.g. 2 ml per litre"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-2">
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
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">
                  Interval (days)
                </label>
                <input
                  type="number"
                  value={sprayInterval}
                  onChange={(e) => setSprayInterval(e.target.value)}
                  placeholder="7"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Notes (optional)
              </label>
              <textarea
                value={sprayNote}
                onChange={(e) => setSprayNote(e.target.value)}
                rows={2}
                placeholder="Kab use karna – e.g. flowering stage, humidity high, etc."
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
              />
            </div>

            <button
              type="submit"
              className="mt-1 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 shadow-sm"
            >
              Save Spray Template
            </button>
          </form>
        </Card>
      </div>

      {/* ASSIGN TEMPLATE TO FARMER */}
      <Card
        title="Assign Template to Farmer"
        subtitle="Yaha se koi bhi drip/spray template kisi farmer ke block par assign kar sakte ho (backend + frontend preview)."
      >
        {loadingFarmers ? (
          <p className="text-sm text-slate-600">Farmers load ho rahe hain...</p>
        ) : farmers.length === 0 ? (
          <p className="text-sm text-slate-600">
            Abhi tak koi farmer register nahi hua.
          </p>
        ) : (
          <form
            onSubmit={handleAssignTemplate}
            className="space-y-2 text-sm"
          >
            <div className="grid md:grid-cols-4 gap-2">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">
                  Farmer
                </label>
                <select
                  value={assignFarmerId}
                  onChange={(e) => setAssignFarmerId(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                >
                  {farmers.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">
                  Template Type
                </label>
                <select
                  value={assignType}
                  onChange={(e) =>
                    setAssignType(e.target.value as AssignmentType)
                  }
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                >
                  <option value="drip">Drip</option>
                  <option value="spray">Spray</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">
                  Template
                </label>
                <select
                  value={assignTemplateName}
                  onChange={(e) => setAssignTemplateName(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                >
                  <option value="">Select template</option>
                  {availableTemplates.map((t) => (
                    <option key={t.id} value={t.name}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">
                  Start Date
                </label>
                <input
                  type="date"
                  value={assignStartDate}
                  onChange={(e) => setAssignStartDate(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-4 gap-2">
              <div className="space-y-1 md:col-span-2">
                <label className="text-xs font-medium text-slate-700">
                  Block / Plot
                </label>
                <input
                  type="text"
                  value={assignBlock}
                  onChange={(e) => setAssignBlock(e.target.value)}
                  placeholder="e.g. Block A"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 shadow-sm"
            >
              Assign Template
            </button>
          </form>
        )}
      </Card>

      {/* TEMPLATE LISTS + ASSIGNMENTS */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card title="Drip Templates">
          {dripTemplates.length === 0 ? (
            <p className="text-sm text-slate-600">
              Abhi tak koi drip template create nahi hua.
            </p>
          ) : (
            <ul className="text-xs text-slate-700 space-y-1">
              {dripTemplates.map((t) => (
                <li
                  key={t.id}
                  className="border border-slate-100 rounded-lg p-2 bg-slate-50"
                >
                  <div className="font-semibold">{t.name}</div>
                  <div>
                    {t.hoursPerDay} hours/day •{" "}
                    {t.fertigation ? "Fertigation ON" : "Fertigation OFF"}
                  </div>
                  {t.note && (
                    <div className="text-[11px] text-slate-500 mt-1">
                      {t.note}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Spray Templates">
          {sprayTemplates.length === 0 ? (
            <p className="text-sm text-slate-600">
              Abhi tak koi spray template create nahi hua.
            </p>
          ) : (
            <ul className="text-xs text-slate-700 space-y-1">
              {sprayTemplates.map((t) => (
                <li
                  key={t.id}
                  className="border border-slate-100 rounded-lg p-2 bg-slate-50"
                >
                  <div className="font-semibold">{t.name}</div>
                  <div className="capitalize">
                    {t.type} • Dose: {t.dose}
                  </div>
                  <div>
                    Water: {t.waterLitres} L • Every {t.intervalDays} days
                  </div>
                  {t.note && (
                    <div className="text-[11px] text-slate-500 mt-1">
                      {t.note}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Recent Assignments">
          {assignments.length === 0 ? (
            <p className="text-sm text-slate-600">
              Abhi tak kisi farmer ko koi template assign nahi hua.
            </p>
          ) : (
            <ul className="text-xs text-slate-700 space-y=1">
              {assignments.map((a) => (
                <li
                  key={a.id}
                  className="border border-slate-100 rounded-lg p-2 bg-slate-50"
                >
                  <div className="font-semibold">
                    {a.type.toUpperCase()} – {a.templateName}
                  </div>
                  <div>
                    Farmer: {a.farmerName} • Block: {a.block}
                  </div>
                  <div>Start: {a.startDate}</div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}