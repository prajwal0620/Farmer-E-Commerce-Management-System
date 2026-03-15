"use client";

import { useState } from "react";
import Card from "@/components/Card";
import { useAuth } from "@/context/AuthContext";

export default function WeatherPage() {
  const { user, setLocation } = useAuth();
  const [manualLocation, setManualLocation] = useState("");
  const [isGettingGps, setIsGettingGps] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isFarmer = user?.role === "farmer";
  const hasLocation = !!user?.locationName || !!(user?.lat && user?.lon);

  const handleUseGps = () => {
    setError(null);

    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setError("Browser GPS support nahi karta. Manual location use karein.");
      return;
    }

    setIsGettingGps(true);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsGettingGps(false);
        const { latitude, longitude } = pos.coords;
        // Yaha sirf frontend me store kar rahe hain:
        setLocation({
          lat: latitude,
          lon: longitude,
          locationName: "My Farm (GPS)",
        });

        // TODO (backend): yeh lat/lon server ko bhi bhejna hai,
        // taaki OpenWeather ka call wahaan se ho.
      },
      () => {
        setIsGettingGps(false);
        setError("Location fetch failed. Manual location use karein.");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      }
    );
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualLocation.trim()) return;
    setError(null);
    setLocation({
      locationName: manualLocation.trim(),
    });

    // TODO (backend): yaha backend ko bhi manual location bhej sakte ho
    // e.g. city/village ko store karke wahaan se weather nikalna.
  };

  const forecast = [
    { day: "Mon", temp: "29°C", rain: "10%", wind: "6 km/h", idealSpray: true },
    { day: "Tue", temp: "31°C", rain: "50%", wind: "12 km/h", idealSpray: false },
    { day: "Wed", temp: "28°C", rain: "70%", wind: "10 km/h", idealSpray: false },
    { day: "Thu", temp: "27°C", rain: "30%", wind: "5 km/h", idealSpray: true },
    { day: "Fri", temp: "30°C", rain: "0%", wind: "4 km/h", idealSpray: true },
    { day: "Sat", temp: "32°C", rain: "10%", wind: "8 km/h", idealSpray: true },
    { day: "Sun", temp: "29°C", rain: "40%", wind: "15 km/h", idealSpray: false },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-baseline md:justify-between gap-2">
        <h1 className="text-xl font-bold text-slate-900">
          Weather
          {user?.locationName && (
            <span className="text-sm font-normal text-slate-600 ml-2">
              — {user.locationName}
            </span>
          )}
        </h1>

        {isFarmer && hasLocation && user?.locationName && (
          <p className="text-xs text-slate-500">
            Location set for this farmer: <b>{user.locationName}</b>
          </p>
        )}
      </div>

      {/* Location selector only for farmers, when location not set */}
      {isFarmer && !hasLocation && (
        <Card
          title="Farm Location Set Karein"
          subtitle="Weather sahi lane ke liye location zaroori hai."
        >
          <div className="space-y-3 text-sm">
            <p className="text-slate-700">
              Aap GPS se ya manually apne farm ka location set kar sakte hain.
            </p>

            {error && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <div className="flex flex-col md:flex-row gap-3 md:items-center">
              <button
                type="button"
                onClick={handleUseGps}
                disabled={isGettingGps}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
              >
                {isGettingGps ? "Detecting GPS..." : "Use GPS Location"}
              </button>

              <span className="text-[11px] text-slate-500">
                GPS se approx farm location set ho jayega.
              </span>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <form
                onSubmit={handleManualSubmit}
                className="flex flex-col md:flex-row gap-2 md:items-center"
              >
                <input
                  type="text"
                  value={manualLocation}
                  onChange={(e) => setManualLocation(e.target.value)}
                  placeholder="Village / City, District (e.g. Sangli, MH)"
                  className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-transparent"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-white text-emerald-700 text-xs font-semibold border border-emerald-500 hover:bg-emerald-50"
                >
                  Save Location
                </button>
              </form>
            </div>
          </div>
        </Card>
      )}

      {/* Aaj ka weather + forecast cards (abhi dummy; baad me backend data aaega) */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card title="Aaj ka Weather">
          <ul className="space-y-1 text-sm">
            <li>Temperature: 30°C</li>
            <li>Rain Probability: 20%</li>
            <li>Humidity: 60%</li>
            <li>Wind Speed: 8 km/h</li>
            <li>UV Index: 7 (High)</li>
          </ul>
        </Card>
        <Card title="Spray Guidance">
          <p className="text-sm">
            High wind (12+ km/h) me spray avoid karein. Light wind + low rain
            wale din “Ideal Spray Days”.
          </p>
        </Card>
        <Card title="Harvesting Days">
          <p className="text-sm">
            Agle 3 din dry &amp; sunny – harvesting ke liye suitable.
          </p>
        </Card>
      </div>

      <Card title="Agale 7 Din ka Weather">
        <div className="grid md:grid-cols-7 gap-2 text-xs">
          {forecast.map((d) => (
            <div
              key={d.day}
              className="rounded-xl border border-slate-100 bg-white p-2 text-center"
            >
              <div className="font-semibold text-slate-800">{d.day}</div>
              <div className="text-slate-700">{d.temp}</div>
              <div className="text-slate-500">Rain: {d.rain}</div>
              <div className="text-slate-500">Wind: {d.wind}</div>
              <div
                className={`mt-1 font-semibold ${
                  d.idealSpray ? "text-emerald-600" : "text-red-500"
                }`}
              >
                {d.idealSpray ? "Ideal Spray" : "Avoid Spray"}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}