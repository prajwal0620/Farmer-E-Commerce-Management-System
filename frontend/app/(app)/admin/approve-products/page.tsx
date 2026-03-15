"use client";

import { useEffect, useState } from "react";
import Card from "@/components/Card";
import { adminApi, Product } from "@/services/api";

const BACKEND_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080";

export default function AdminApproveProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await adminApi.getPendingProducts();
      setProducts(res.data);
      if (res.data.length > 0) setSelectedId(res.data[0].id);
      else setSelectedId(null);
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        "Pending products load nahi ho paaye.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const selectedProduct =
    products.find((p) => p.id === selectedId) || null;

  const handleStatusChange = async (
    id: number,
    status: "APPROVED" | "REJECTED"
  ) => {
    try {
      await adminApi.approveProduct(id, status);
      await loadProducts();
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        "Status update nahi ho paaya.";
      alert(msg);
    }
  };

  // backend se aaya imageUrl '/uploads/xyz.jpg' hoga.
  // Usko full URL banana hai: http://localhost:8080/uploads/xyz.jpg
  const getImageSrc = (imageUrl: string | null) => {
    if (imageUrl) {
      // ensure no double slash
      if (imageUrl.startsWith("http")) return imageUrl;
      return `${BACKEND_BASE_URL.replace(/\/$/, "")}${imageUrl}`;
    }
    // fallback sample image (frontend public folder)
    return "/grapes-sample-1.jpg";
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">
        Approve Grapes Listings
      </h1>

      {loading && (
        <p className="text-sm text-slate-600">Loading pending products...</p>
      )}
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {!loading && !error && (
        <div className="grid lg:grid-cols-3 gap-4">
          {/* LEFT: Table */}
          <div className="lg:col-span-2">
            <Card
              title="Pending / Recent Grapes Listings"
              subtitle="Farmer ne jo product upload kiya hai, uska grade, quantity, price, photo dekh ke approve ya reject karo."
            >
              {products.length === 0 ? (
                <p className="text-sm text-slate-600">
                  Abhi koi pending grapes listing nahi hai.
                </p>
              ) : (
                <table className="w-full text-xs md:text-sm">
                  <thead className="bg-slate-50 border-b">
                    <tr>
                      <th className="px-3 py-2 text-left">Photo</th>
                      <th className="px-3 py-2 text-left">Farmer</th>
                      <th className="px-3 py-2 text-left">Grade</th>
                      <th className="px-3 py-2 text-left">Qty (kg)</th>
                      <th className="px-3 py-2 text-left">
                        Expected (₹/kg)
                      </th>
                      <th className="px-3 py-2 text-left">Status</th>
                      <th className="px-3 py-2 text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr
                        key={p.id}
                        className={`border-b last:border-0 cursor-pointer ${
                          selectedId === p.id
                            ? "bg-emerald-50"
                            : "hover:bg-slate-50"
                        }`}
                        onClick={() => setSelectedId(p.id)}
                      >
                        <td className="px-3 py-2">
                          <div className="h-12 w-16 relative rounded-md overflow-hidden border border-slate-200 bg-slate-100">
                            <img
                              src={getImageSrc(p.imageUrl)}
                              alt="Grapes"
                              className="h-full w-full object-cover"
                            />
                          </div>
                        </td>
                        <td className="px-3 py-2">
                          {p.farmer?.name || "Farmer"}
                        </td>
                        <td className="px-3 py-2">{p.grade}</td>
                        <td className="px-3 py-2">{p.quantityKg}</td>
                        <td className="px-3 py-2">
                          ₹{p.expectedPricePerKg}
                        </td>
                        <td className="px-3 py-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                              p.status === "PENDING"
                                ? "bg-amber-100 text-amber-700"
                                : p.status === "APPROVED"
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td
                          className="px-3 py-2 space-x-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            className="text-[11px] text-emerald-700 font-semibold hover:underline"
                            onClick={() =>
                              handleStatusChange(p.id, "APPROVED")
                            }
                          >
                            Approve
                          </button>
                          <button
                            className="text-[11px] text-red-600 font-semibold hover:underline"
                            onClick={() =>
                              handleStatusChange(p.id, "REJECTED")
                            }
                          >
                            Reject
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Card>
          </div>

          {/* RIGHT: Selected product preview */}
          <div className="lg:col-span-1">
            <Card title="Selected Product Preview">
              {selectedProduct ? (
                <div className="space-y-3 text-sm">
                  <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                    <img
                      src={getImageSrc(selectedProduct.imageUrl)}
                      alt="Grapes big preview"
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div>
                    <p>
                      Farmer:{" "}
                      <b>{selectedProduct.farmer?.name || "Farmer"}</b>
                    </p>
                    <p>
                      Grade: <b>{selectedProduct.grade}</b>
                    </p>
                    <p>
                      Quantity:{" "}
                      <b>{selectedProduct.quantityKg} kg</b>
                    </p>
                    <p>
                      Expected Price:{" "}
                      <b>₹{selectedProduct.expectedPricePerKg}/kg</b>
                    </p>
                    <p className="mt-1">
                      Status:{" "}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          selectedProduct.status === "PENDING"
                            ? "bg-amber-100 text-amber-700"
                            : selectedProduct.status === "APPROVED"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {selectedProduct.status}
                      </span>
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      className="flex-1 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 shadow-sm"
                      onClick={() =>
                        handleStatusChange(
                          selectedProduct.id,
                          "APPROVED"
                        )
                      }
                    >
                      Approve
                    </button>
                    <button
                      className="flex-1 px-3 py-1.5 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700 shadow-sm"
                      onClick={() =>
                        handleStatusChange(
                          selectedProduct.id,
                          "REJECTED"
                        )
                      }
                    >
                      Reject
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-500">
                    Note: Backend se imageUrl `/uploads/...` format me aata
                    hai, jise hum {BACKEND_BASE_URL + "/uploads/..."} se full URL
                    bana ke dikha rahe hain.
                  </p>
                </div>
              ) : (
                <p className="text-sm text-slate-600">
                  Table se koi product select karein preview ke liye.
                </p>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}