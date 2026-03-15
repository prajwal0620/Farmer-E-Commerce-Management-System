"use client";

import { useEffect, useState } from "react";
import Card from "@/components/Card";
import { useAuth } from "@/context/AuthContext";
import { farmerApi } from "@/services/api";

type Grade = "A" | "B" | "C";

export default function UploadProductPage() {
  const { user } = useAuth();

  // Multiple image files
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);

  const [quantity, setQuantity] = useState("");
  const [grade, setGrade] = useState<Grade>("A");
  const [expectedPrice, setExpectedPrice] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // clean up object URLs on unmount
  useEffect(() => {
    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previews]);

  const handleFileChange = (fileList: FileList | null) => {
    // revoke old previews
    previews.forEach((url) => URL.revokeObjectURL(url));
    setPreviews([]);
    setFiles([]);

    if (!fileList || fileList.length === 0) return;

    const arr = Array.from(fileList);
    const urls = arr.map((f) => URL.createObjectURL(f));
    setFiles(arr);
    setPreviews(urls);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) {
      setError("Farmer ID missing. Login dobara karein.");
      return;
    }
    if (!quantity || !expectedPrice) {
      setError("Quantity aur Expected Price zaroori hai.");
      return;
    }

    try {
      setSaving(true);
      setError(null);
      setMessage(null);

      let imageUrl: string | null = null;

      // 1) Multiple images upload karo (agar selected hain)
      if (files.length > 0) {
        // Har file ke liye backend upload-image endpoint call karte hain
        const uploads = await Promise.all(
          files.map((file) => farmerApi.uploadProductImage(user.id, file))
        );

        const urls = uploads
          .map((res) => res.data?.imageUrl)
          .filter(Boolean) as string[];

        if (urls.length > 0) {
          // Abhi ke liye pehli image ko main imageUrl mana:
          imageUrl = urls[0];
        }
        // NOTE:
        // Agar tum chaho to baaki urls ko bhi kisi extraTextField me bhej sakte ho
        // (e.g. extraImageUrls: urls.slice(1)), lekin backend entity me abhi field nahi hai.
      }

      // 2) Product create karo
      await farmerApi.addProduct(user.id, {
        grade,
        quantityKg: Number(quantity),
        expectedPricePerKg: Number(expectedPrice),
        imageUrl, // pehli image ka URL, ya null
      });

      // reset state
      previews.forEach((url) => URL.revokeObjectURL(url));
      setPreviews([]);
      setFiles([]);
      setQuantity("");
      setExpectedPrice("");
      setGrade("A");
      setMessage(
        "Product upload ho gaya (multiple images). Admin approval pending hai."
      );
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        "Product upload nahi ho paaya.";
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 max-w-3xl">
      <h1 className="text-xl font-bold text-slate-900">
        Upload Grapes Listing
      </h1>

      <Card
        title="Grapes Details"
        subtitle="Multiple photos, quantity, grade, expected price (Admin approval ke baad vyapari ko dikhai dega)."
      >
        {error && (
          <p className="mb-2 text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
            {error}
          </p>
        )}
        {message && (
          <p className="mb-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2">
            {message}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Photos (Multiple allowed)
              </label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => handleFileChange(e.target.files)}
                className="w-full text-xs border border-dashed border-emerald-300 rounded-xl px-3 py-2 bg-emerald-50/40"
              />
              {files.length > 0 && (
                <p className="text-[11px] text-slate-500 mt-1">
                  Selected:{" "}
                  <span className="font-medium">
                    {files.length} file{files.length > 1 ? "s" : ""}
                  </span>
                </p>
              )}

              {previews.length > 0 && (
                <div className="mt-2">
                  <p className="text-[11px] text-slate-500 mb-1">
                    Preview (sabhi images):
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {previews.map((url, idx) => (
                      <div
                        key={idx}
                        className="h-20 w-full rounded-lg overflow-hidden border border-slate-200 bg-slate-100"
                      >
                        <img
                          src={url}
                          alt={`Preview ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Quantity (kg)
              </label>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                placeholder="e.g. 500"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Grade
              </label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value as Grade)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
              >
                <option value="A">A (Export)</option>
                <option value="B">B (Local)</option>
                <option value="C">C (Loose)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Expected Price (₹/kg)
              </label>
              <input
                type="number"
                value={expectedPrice}
                onChange={(e) => setExpectedPrice(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                placeholder="e.g. 45"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-2 w-full md:w-auto px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {saving ? "Uploading..." : "Submit for Admin Approval"}
          </button>
        </form>
      </Card>
    </div>
  );
}