"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  PackagePlus,
  ArrowLeft,
  CheckCircle2,
  Truck,
  Hash,
} from "lucide-react";
import { ServiceSlug } from "@/lib/constants";
import { SourceBadge } from "@/components/ui/source-badge";
import { formatCurrency } from "@/lib/money";
import { NumberInput } from "@/components/ui/number-input";
import { usePlatformStore } from "@/lib/platform-store";

interface StockInItem {
  productId: string;
  productName: string;
  qty: number;
  unit: string;
  supplier: string;
  invoiceNo: string;
  costKobo: number;
  date: string;
}

const BUILDERS_STOCK_IN_KEY = "zino_builders_stock_in_prod_v1";

export default function TopBuildersStockInPage() {
  const { products: storeProducts, adjustProductStock, recordTransaction } = usePlatformStore();

  const builderProducts = useMemo(
    () => storeProducts.filter((p) => p.source === ServiceSlug.BUILDERS && p.status !== "ARCHIVED"),
    [storeProducts]
  );

  const [supplier, setSupplier] = useState("");
  const [invoiceNo, setInvoiceNo] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("");
  const [customProductName, setCustomProductName] = useState("");
  const [quantity, setQuantity] = useState<number>(10);
  const [unitCost, setUnitCost] = useState<number>(0);
  const [notes, setNotes] = useState("");
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [history, setHistory] = useState<StockInItem[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(BUILDERS_STOCK_IN_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setHistory(parsed);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!selectedProduct && builderProducts.length > 0) {
      setSelectedProduct(builderProducts[0].id);
    }
  }, [builderProducts, selectedProduct]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const matchedProd = builderProducts.find(
      (p) => p.id === selectedProduct || p.sku === selectedProduct
    );
    const productName = matchedProd ? matchedProd.name : customProductName.trim();
    if (!productName || !supplier.trim()) return;

    const qtyNum = Number(quantity) || 1;
    const costKobo = Math.round(qtyNum * Number(unitCost || 0) * 100);
    const refNo = invoiceNo.trim() || `SIN-${Math.floor(10000 + Math.random() * 90000)}`;
    const today = new Date().toISOString().split("T")[0];

    const newItem: StockInItem = {
      productId: matchedProd?.id || `tb_${Date.now()}`,
      productName,
      qty: qtyNum,
      unit: "units",
      supplier: supplier.trim(),
      invoiceNo: refNo,
      costKobo,
      date: today,
    };

    const next = [newItem, ...history];
    setHistory(next);
    try {
      window.localStorage.setItem(BUILDERS_STOCK_IN_KEY, JSON.stringify(next));
    } catch {}

    if (matchedProd) {
      adjustProductStock(matchedProd.id, qtyNum);
    }

    recordTransaction({
      source: ServiceSlug.BUILDERS,
      activityType: "EXPENSE",
      activitySummary: `Yard Stock-In (+${qtyNum} ${productName}) from ${supplier.trim()}`,
      invoiceNo: refNo,
      customer: supplier.trim(),
      amountKobo: costKobo,
      location: "Top Builders Main Yard",
      status: "PAID",
      createdAt: today,
    });

    setSupplier("");
    setInvoiceNo("");
    setCustomProductName("");
    setNotes("");
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <Link
              href="/admin/builders/stock"
              className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:text-gray-900 hover:bg-white"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">Stock In (Receive Inventory)</h1>
            <SourceBadge source={ServiceSlug.BUILDERS} size="md" />
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Top Builders Yard: Record supplier deliveries and update live material inventory.
          </p>
        </div>

        <Link
          href="/admin/builders/stock"
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 shadow-sm"
        >
          View Stock Sheet
        </Link>
      </div>

      {savedSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-emerald-800 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Inventory delivery recorded and product stock quantity updated!</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-1 bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-4"
        >
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <PackagePlus className="w-4 h-4 text-amber-600" />
            <h2 className="text-sm font-bold text-gray-900">Log Incoming Delivery</h2>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Select Material
            </label>
            {builderProducts.length > 0 ? (
              <select
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
              >
                {builderProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (Stock: {p.totalStock})
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                required
                placeholder="Enter material name..."
                value={customProductName}
                onChange={(e) => setCustomProductName(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg"
              />
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Quantity Received
              </label>
              <NumberInput
                min={1}
                value={quantity}
                onChange={(v) => setQuantity(v === "" ? 0 : Number(v))}
                required
                className="px-3 py-2 text-xs border border-gray-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Unit Cost (₦)
              </label>
              <NumberInput
                min={0}
                value={unitCost}
                onChange={(v) => setUnitCost(v === "" ? 0 : Number(v))}
                required
                prefix="₦"
                className="py-2 text-xs border border-gray-200 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Supplier / Manufacturer
            </label>
            <div className="relative">
              <Truck className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                placeholder="Supplier company name"
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                className="w-full pl-8 pr-3 py-2 text-xs border border-gray-200 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Waybill / Supplier Invoice No.
            </label>
            <div className="relative">
              <Hash className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Waybill or invoice ref"
                value={invoiceNo}
                onChange={(e) => setInvoiceNo(e.target.value)}
                className="w-full pl-8 pr-3 py-2 text-xs border border-gray-200 rounded-lg font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Delivery Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Truck plate number, driver name, or batch remark..."
              className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg"
            />
          </div>

          <div className="p-3 rounded-lg bg-amber-50/60 border border-amber-100 flex items-center justify-between">
            <span className="text-xs text-gray-600 font-medium">Total Batch Cost:</span>
            <span className="text-sm font-bold text-gray-900">
              {formatCurrency(Number(quantity) * Number(unitCost) * 100)}
            </span>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs rounded-lg shadow-sm transition-colors"
          >
            Confirm &amp; Update Stock Level
          </button>
        </form>

        {/* Recent Stock-In Deliveries */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-4">
          <h2 className="text-sm font-bold text-gray-900">Recent Stock-In Deliveries</h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500 bg-gray-50/60">
                  <th className="py-2.5 px-3 font-semibold">Date</th>
                  <th className="py-2.5 px-3 font-semibold">Material</th>
                  <th className="py-2.5 px-3 font-semibold">Qty Added</th>
                  <th className="py-2.5 px-3 font-semibold">Supplier</th>
                  <th className="py-2.5 px-3 font-semibold">Waybill #</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Total Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {history.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-gray-400">
                      No stock-in deliveries recorded yet.
                    </td>
                  </tr>
                ) : (
                  history.map((item, idx) => (
                    <tr key={idx} className="hover:bg-gray-50/60">
                      <td className="py-3 px-3 text-gray-500">{item.date}</td>
                      <td className="py-3 px-3 font-semibold text-gray-900">{item.productName}</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold">
                          +{item.qty} {item.unit}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-gray-700">{item.supplier}</td>
                      <td className="py-3 px-3 font-mono text-gray-600">{item.invoiceNo}</td>
                      <td className="py-3 px-3 text-right font-semibold text-gray-900">
                        {formatCurrency(item.costKobo)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
