"use client";

import { useEffect, useState } from "react";
import Card from "@/components/Card";
import { useAuth } from "@/context/AuthContext";
import {
  farmerApi,
  adminApi,
  DripScheduleResponse,
  SprayScheduleResponse,
  Product,
  Notification,
  MarketRate,
  Vyapari,
} from "@/services/api";

type FarmerDashboardData = {
  drip?: DripScheduleResponse;
  spray?: SprayScheduleResponse;
  products?: Product[];
  notifications?: Notification[];
  market?: MarketRate[];
  vyaparis?: Vyapari[];
};

type AdminDashboardData = {
  farmersCount: number;
  pendingProductsCount: number;
  vyapariCount: number;
  notifications?: Notification[];
  market?: MarketRate[];
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [farmerData, setFarmerData] = useState<FarmerDashboardData | null>(
    null
  );
  const [adminData, setAdminData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      try {
        setLoading(true);
        setError(null);

        if (user.role === "farmer") {
          if (!user.id) {
            throw new Error("Farmer ID missing. Please login again.");
          }

          const [
            dripRes,
            sprayRes,
            productsRes,
            notifRes,
            marketRes,
            vyapariRes,
          ] = await Promise.all([
            farmerApi.getDripSchedule(user.id),
            farmerApi.getSpraySchedule(user.id),
            farmerApi.getProductsForFarmer(user.id),
            farmerApi.getNotifications(user.id),
            adminApi.getMarketRates(),
            farmerApi.getVyapariList(),
          ]);

          setFarmerData({
            drip: dripRes.data,
            spray: sprayRes.data,
            products: productsRes.data,
            notifications: notifRes.data,
            market: marketRes.data,
            vyaparis: vyapariRes.data,
          });
        } else {
          // Admin
          const [farmersRes, pendingRes, vyapariRes, notifRes, marketRes] =
            await Promise.all([
              adminApi.getFarmers(),
              adminApi.getPendingProducts(),
              adminApi.getVyapariList(),
              adminApi.getNotifications(),
              adminApi.getMarketRates(),
            ]);

          setAdminData({
            farmersCount: (farmersRes.data || []).length,
            pendingProductsCount: (pendingRes.data || []).length,
            vyapariCount: (vyapariRes.data || []).length,
            notifications: notifRes.data,
            market: marketRes.data,
          });
        }
      } catch (err: any) {
        const msg =
          err?.response?.data?.error ||
          err?.message ||
          "Dashboard data could not be loaded.";
        setError(msg);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [user]);

  if (!user) return null;

  const isFarmer = user.role === "farmer";

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900">
            {isFarmer ? "Farmer Dashboard" : "Admin Dashboard"}
          </h1>
          <p className="text-xs text-slate-500">
            {isFarmer
              ? "Quick overview of drip, spray, pruning, plantation, market, buyers and notifications."
              : "Overview of farmers, schedules, market prices, buyers and product approvals."}
          </p>
        </div>
      </div>

      {loading && (
        <p className="text-sm text-slate-600">Loading dashboard…</p>
      )}
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {!loading && !error && (
        <>
          {isFarmer ? (
            <FarmerDashboard data={farmerData} />
          ) : (
            <AdminDashboard data={adminData} />
          )}
        </>
      )}
    </div>
  );
}

// ==================== FARMER DASHBOARD ====================

function FarmerDashboard({ data }: { data: FarmerDashboardData | null }) {
  if (!data) {
    return (
      <p className="text-sm text-slate-600">
        No dashboard data available yet.
      </p>
    );
  }

  const dripToday = data.drip?.today?.length || 0;
  const sprayToday = data.spray?.today?.length || 0;
  const pendingProducts =
    data.products?.filter((p) => p.status === "PENDING").length || 0;
  const approvedProducts =
    data.products?.filter((p) => p.status === "APPROVED").length || 0;
  const notifCount = data.notifications?.length || 0;
  const vyapariCount = data.vyaparis?.length || 0;

  const latestMarket = (data.market || []).slice(0, 3);

  return (
    <>
      <div className="grid md:grid-cols-3 gap-4">
        <Card
          title="Today’s Drip"
          subtitle="Block-wise irrigation & fertigation"
        >
          <p className="text-sm">
            Drip slots today: <b>{dripToday}</b>
          </p>
          {data.drip?.today?.[0] && (
            <p className="text-xs text-slate-600 mt-1">
              First: {data.drip.today[0].block} –{" "}
              {data.drip.today[0].startTime} to{" "}
              {data.drip.today[0].endTime} (
              {data.drip.today[0].fertigation ? "Fertigation" : "Normal drip"}
              )
            </p>
          )}
        </Card>

        <Card title="Today’s Spray" subtitle="Planned sprays for today">
          <p className="text-sm">
            Spray slots today: <b>{sprayToday}</b>
          </p>
          {data.spray?.today?.[0] && (
            <p className="text-xs text-slate-600 mt-1">
              {data.spray.today[0].type} – {data.spray.today[0].product} (
              {data.spray.today[0].dose})
            </p>
          )}
        </Card>

        <Card title="Notifications">
          <p className="text-sm">
            Total notifications: <b>{notifCount}</b>
          </p>
          {data.notifications?.[0] && (
            <p className="text-xs text-slate-600 mt-1 truncate">
              Latest: {data.notifications[0].title || "Notification"} –{" "}
              {data.notifications[0].message}
            </p>
          )}
        </Card>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card title="Grapes Listings">
          <p className="text-sm">
            Pending approvals: <b>{pendingProducts}</b>
          </p>
          <p className="text-sm">
            Approved products: <b>{approvedProducts}</b>
          </p>
        </Card>

        <Card title="Mandi Market Snapshot">
          {latestMarket.length === 0 ? (
            <p className="text-sm text-slate-600">
              No market rates available yet.
            </p>
          ) : (
            <ul className="text-xs text-slate-700 space-y-1">
              {latestMarket.map((m) => (
                <li key={m.id}>
                  {m.mandi}: <b>₹{m.pricePerKg}/kg</b> ({m.type})
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Buyer Activity">
          <p className="text-sm">
            Total buyers: <b>{vyapariCount}</b>
          </p>
          {data.vyaparis?.[0] && (
            <p className="text-xs text-slate-600 mt-1">
              Example: {data.vyaparis[0].name} –{" "}
              {data.vyaparis[0].packingType}
            </p>
          )}
        </Card>
      </div>
    </>
  );
}

// ==================== ADMIN DASHBOARD ====================

function AdminDashboard({ data }: { data: AdminDashboardData | null }) {
  if (!data) {
    return (
      <p className="text-sm text-slate-600">
        No admin dashboard data available yet.
      </p>
    );
  }

  const latestMarket = (data.market || []).slice(0, 3);
  const latestNotifs = (data.notifications || []).slice(0, 3);

  return (
    <>
      <div className="grid md:grid-cols-3 gap-4">
        <Card title="Total Farmers">
          <p className="text-sm">
            Registered farmers: <b>{data.farmersCount}</b>
          </p>
        </Card>
        <Card title="Pending Product Approvals">
          <p className="text-sm">
            Pending products: <b>{data.pendingProductsCount}</b>
          </p>
        </Card>
        <Card title="Active Buyers">
          <p className="text-sm">
            Total buyers: <b>{data.vyapariCount}</b>
          </p>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Card title="Recent Notifications">
          {latestNotifs.length === 0 ? (
            <p className="text-sm text-slate-600">
              No notifications have been sent yet.
            </p>
          ) : (
            <ul className="text-xs text-slate-700 space-y-1">
              {latestNotifs.map((n) => (
                <li key={n.id}>
                  <b>{n.title || "Notification"}:</b> {n.message}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Recent Market Price Updates">
          {latestMarket.length === 0 ? (
            <p className="text-sm text-slate-600">
              No market rates entered yet.
            </p>
          ) : (
            <ul className="text-xs text-slate-700 space-y-1">
              {latestMarket.map((m) => (
                <li key={m.id}>
                  {m.date} – {m.mandi}: <b>₹{m.pricePerKg}/kg</b> ({m.type})
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}