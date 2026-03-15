import React from "react";

const grapeVarieties = [
  {
    name: "Thompson Seedless",
    tag: "Export • White",
    notes: "Classic green seedless table grape with excellent crunch and consistent quality.",
    bestFor: "Export cartons, supermarkets, raisin making.",
    brix: "17–20 °Brix",
  },
  {
    name: "Sonaka",
    tag: "Premium • Elongated",
    notes: "Long, attractive berries with good shine and firmness. High demand in export markets.",
    bestFor: "Premium export packs and high-end retail.",
    brix: "18–21 °Brix",
  },
  {
    name: "Super Sonaka",
    tag: "High Yield • Elongated",
    notes: "Improved Sonaka type with better berry size, uniform bunches and strong yield potential.",
    bestFor: "Large export programs and domestic premium markets.",
    brix: "18–21 °Brix",
  },
  {
    name: "SSN (Super Sonaka New)",
    tag: "New Gen • Elongated",
    notes: "New generation Super Sonaka selection, bred for better colour, berry length and shelf life.",
    bestFor: "Long-distance export, CA shipping.",
    brix: "18–22 °Brix",
  },
  {
    name: "Govinda",
    tag: "Colored • Table",
    notes: "Attractive light-red to pink berries with good sweetness and consumer appeal.",
    bestFor: "Domestic premium markets and mixed-colour export boxes.",
    brix: "18–22 °Brix",
  },
  {
    name: "Anushka",
    tag: "Colored • Crunchy",
    notes: "Uniform pink berries with firm pulp, good shelf life and strong crunch.",
    bestFor: "Retail chains, branded boxes and premium domestic sales.",
    brix: "18–22 °Brix",
  },
  {
    name: "Sharad Seedless",
    tag: "Colored • Sweet",
    notes: "Light pink to reddish berries with high sugar and a very pleasant eating quality.",
    bestFor: "Festive demand, domestic and nearby export markets.",
    brix: "18–22 °Brix",
  },
  {
    name: "Black Seedless / Raisin Types",
    tag: "Black • Processing",
    notes: "Dark berries with high sugar, ideal for raisins, juice and speciality fresh sales.",
    bestFor: "Raisin making, juice, niche fresh-fruit markets.",
    brix: "19–23 °Brix",
  },
];

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen relative overflow-hidden font-inter">
      {/* ========= BACKGROUND ========= */}
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-900 via-slate-950 to-emerald-800" />

      {/* Floating glows */}
      <div className="absolute h-72 w-72 bg-emerald-400/25 rounded-full blur-3xl -top-20 -left-24 animate-pulse" />
      <div className="absolute h-80 w-80 bg-violet-500/25 rounded-full blur-3xl -bottom-32 -right-16 animate-pulse" />
      <div className="absolute h-60 w-60 bg-emerald-300/20 rounded-full blur-3xl top-1/3 left-1/4 animate-pulse" />

      {/* Radial shine overlays */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(236,252,203,0.20)_0,transparent_55%),radial-gradient(circle_at_bottom_right,rgba(221,214,254,0.22)_0,transparent_55%)]" />

      {/* ========= CONTENT ========= */}
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-6xl grid md:grid-cols-5 gap-10 items-center">
          {/* LEFT SECTION */}
          <div className="md:col-span-3 space-y-8 hidden md:block text-white/90 animate-fadeIn">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-5 py-1.5 text-[11px] uppercase tracking-[0.15em] shadow-lg backdrop-blur-md">
              <span className="text-xl">🍇</span>
              <span>Farmer Smart Farm System</span>
            </div>

            {/* Title */}
            <div className="space-y-3">
              <h1 className="text-4xl md:text-[2.8rem] font-extrabold text-emerald-50 leading-tight drop-shadow-xl">
                Smart Farm Management
                <br /> & Grapes E-Commerce
              </h1>
              <p className="text-sm md:text-base text-emerald-100/90 leading-relaxed max-w-xl">
                One platform for weather-aware irrigation, spray scheduling,
                pruning tracking, mandi prices, buyer management & direct grape sales.
              </p>
            </div>

            <div className="h-px w-24 bg-emerald-300/70 rounded-full" />

            {/* VARIETY GRID */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs md:text-sm font-semibold text-emerald-100 uppercase tracking-wide">
                  Key Grape Varieties Supported
                </p>
                <p className="text-[10px] md:text-xs text-emerald-100/70">
                  Optimised packing & buyer matching.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {grapeVarieties.map((v) => (
                  <div
                    key={v.name}
                    className="relative group bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl px-4 py-3 shadow-[0_8px_30px_rgba(0,0,0,0.4)] hover:shadow-[0_10px_45px_rgba(0,0,0,0.55)] transition-all duration-300 hover:-translate-y-1"
                  >
                    {/* Glow on hover */}
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-emerald-400/0 via-emerald-400/20 to-emerald-400/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    <div className="relative flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">🍇</span>
                        <span className="text-[13px] font-semibold text-emerald-50">
                          {v.name}
                        </span>
                      </div>
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-300/30 text-emerald-50 whitespace-nowrap">
                        {v.tag}
                      </span>
                    </div>

                    <p className="relative text-[11px] text-emerald-100/95 mt-1 leading-snug">
                      {v.notes}
                    </p>

                    <p className="relative text-[10px] text-emerald-100/85 mt-1">
                      <span className="font-semibold">Best use:</span> {v.bestFor}
                    </p>

                    <p className="relative text-[10px] text-emerald-100/85">
                      <span className="font-semibold">Typical sweetness:</span> {v.brix}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT SECTION (LOGIN FORM) */}
          <div className="md:col-span-2 flex justify-center animate-fadeInUp">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
