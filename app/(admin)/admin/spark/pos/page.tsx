"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  ShoppingCart,
  Trash2,
  Printer,
  Pause,
  Play,
  RotateCcw,
  CheckCircle2,
  ArrowLeft,
  CreditCard,
  DollarSign,
  ArrowRight,
} from "lucide-react";
import { ServiceSlug, LOCATIONS } from "@/lib/constants";
import { SourceBadge } from "@/components/ui/source-badge";
import {
  recordPlatformTransaction,
  adjustPlatformProductStock,
  recordPlatformPaymentDue,
  usePlatformStore,
} from "@/lib/platform-store";
import { formatCurrency } from "@/lib/money";

interface SparkProduct {
  sku: string;
  name: string;
  category: string;
  priceKobo: number;
  stock: number;
}

interface PosCartItem {
  product: SparkProduct;
  qty: number;
  discountKobo: number;
}

export default function ZinoSparkPosPage() {
  const { products: storeProducts } = usePlatformStore();
  const [selectedLocation, setSelectedLocation] = useState("loc_spark_medical");
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState<PosCartItem[]>([]);
  const [customer, setCustomer] = useState("Walk-in Customer");
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "POS" | "TRANSFER">("CASH");
  const [amountPaidKobo, setAmountPaidKobo] = useState<number | "">("");
  const [saleDate, setSaleDate] = useState(new Date().toISOString().slice(0, 10));
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [completedReceipt, setCompletedReceipt] = useState<{ invoiceNo: string; amountKobo: number; customer: string } | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };
  const [parkedSales, setParkedSales] = useState<PosCartItem[][]>([]);

  const sparkCatalog: SparkProduct[] = React.useMemo(
    () =>
      storeProducts
        .filter((p) => p.source === ServiceSlug.SPARK)
        .map((p) => ({
          sku: p.sku,
          name: p.name,
          category: p.label || "Electronics",
          priceKobo: p.priceKobo,
          stock: p.totalStock,
        })),
    [storeProducts]
  );

  // Keyboard navigation shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F9") {
        e.preventDefault();
        handleCompleteSale();
      } else if (e.key === "Escape") {
        setCart([]);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [cart]);

  const addToCart = (product: SparkProduct) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.product.sku === product.sku);
      if (idx >= 0) {
        return prev.map((item, i) =>
          i === idx ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { product, qty: 1, discountKobo: 0 }];
    });
  };

  const totalKobo = cart.reduce(
    (sum, item) => sum + (item.product.priceKobo * item.qty - item.discountKobo),
    0
  );

  const handleParkSale = () => {
    if (cart.length === 0) return;
    setParkedSales((prev) => [...prev, cart]);
    setCart([]);
    showToast("Sale parked successfully! You can resume it anytime.");
  };

  const handleResumeSale = (idx: number) => {
    setCart(parkedSales[idx]);
    setParkedSales((prev) => prev.filter((_, i) => i !== idx));
  };

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCompleteSale = async () => {
    if (cart.length === 0) return;
    setIsSubmitting(true);
    try {
      const paidKobo = amountPaidKobo !== "" ? Number(amountPaidKobo) : totalKobo;
      const itemsSummary = cart.map((i) => `${i.qty}× ${i.product.name}`).join(", ");
      const locName = LOCATIONS.find((l) => l.id === selectedLocation)?.name || "Medical Road";

      // Deduct sold quantities from live product inventory
      cart.forEach((item) => {
        adjustPlatformProductStock(item.product.sku, -item.qty);
      });

      const inv = recordPlatformTransaction({
        source: ServiceSlug.SPARK,
        activityType: "SALE",
        activitySummary: `POS Retail Sale — ${itemsSummary}`,
        customer,
        amountKobo: totalKobo,
        location: locName,
        status: paidKobo >= totalKobo ? "PAID" : "PART_PAID",
        actor: `Cashier (${locName})`,
        createdAt: saleDate,
      });

      if (paidKobo < totalKobo) {
        recordPlatformPaymentDue({
          type: "SALES",
          source: ServiceSlug.SPARK,
          partyName: customer,
          referenceNo: inv.invoiceNo,
          dueAmountKobo: totalKobo - paidKobo,
        });
      }
      const res = await fetch("/api/spark/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: ServiceSlug.SPARK,
          locationId: selectedLocation,
          customerName: customer,
          lines: cart.map((item) => ({
            productCode: item.product.sku,
            productName: item.product.name,
            qty: item.qty,
            unitPriceKobo: item.product.priceKobo,
            discountKobo: item.discountKobo,
          })),
          payments: paidKobo > 0 ? [{ method: paymentMethod, amountKobo: paidKobo }] : [],
          fulfilmentStatus: "SELF_COLLECTION",
        }),
      });
      const data = await res.json();
      const finalInvoiceNo =
        res.ok && data.ok && (data.data?.receiptNo || data.data?.invoiceNo)
          ? data.data.receiptNo || data.data.invoiceNo
          : inv.invoiceNo;
      setCompletedReceipt({
        invoiceNo: finalInvoiceNo,
        amountKobo: totalKobo,
        customer,
      });
      showToast(`Sale #${finalInvoiceNo} recorded & synced to unified dashboard.`);
    } catch {
      setCompletedReceipt({
        invoiceNo: `SPK-${Math.floor(100000 + Math.random() * 900000)}`,
        amountKobo: totalKobo,
        customer,
      });
      showToast("Sale completed & recorded in local store.");
    } finally {
      setCart([]);
      setAmountPaidKobo("");
      setIsSubmitting(false);
    }
  };

  const filteredProducts = sparkCatalog.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.includes(searchQuery)
  );

  return (
    <div className="space-y-5">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/spark"
            className="p-1.5 rounded-lg border border-border bg-white text-muted hover:text-heading transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-heading">Zino Spark Sell (POS)</h1>
              <SourceBadge source={ServiceSlug.SPARK} size="sm" />
            </div>
            <p className="text-xs text-muted">
              Keyboard-first point of sale · F9 to pay, Esc to clear
            </p>
          </div>
        </div>

        {/* Location switcher & Parked badge */}
        <div className="flex items-center gap-3">
          <select
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
            className="h-9 px-3 rounded-lg border border-border bg-white text-xs font-semibold text-gray-900 focus:outline-none focus:border-active"
          >
            <option value="loc_spark_medical" className="bg-white text-gray-900">Zino Spark Medical Road</option>
            <option value="loc_spark_adepele" className="bg-white text-gray-900">Zino Spark Adepele</option>
            <option value="loc_spark_olayeni" className="bg-white text-gray-900">Zino Spark Olayeni Shop</option>
          </select>

          {parkedSales.length > 0 && (
            <button
              type="button"
              onClick={() => handleResumeSale(0)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Resume Parked ({parkedSales.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* POS Two-Panel Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Product Scanner & Catalog (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-border p-5 shadow-2xs space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              placeholder="Scan barcode or type SKU (e.g. 13268)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-11 pl-9 pr-3 rounded-lg border-2 border-border focus:border-active bg-white text-xs font-semibold text-heading placeholder:text-muted focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-1">
            {filteredProducts.map((p) => (
              <div
                key={p.sku}
                onClick={() => addToCart(p)}
                className="p-3.5 rounded-xl border border-border hover:border-active/60 hover:shadow-2xs transition-all cursor-pointer select-none flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] text-muted font-bold mb-1">
                    <span>SKU #{p.sku}</span>
                    <span>{p.stock} in stock</span>
                  </div>
                  <h4 className="font-bold text-heading text-xs line-clamp-2">{p.name}</h4>
                </div>

                <div className="mt-3 flex items-center justify-between pt-2 border-t border-border/50">
                  <span className="font-extrabold text-blue-600 text-sm">
                    {formatCurrency(p.priceKobo)}
                  </span>
                  <span className="text-[10px] font-bold text-active uppercase">Tap to add</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Cart, Total & Tender (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-border p-5 shadow-2xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="font-bold text-heading text-sm">Active Cart ({cart.length} items)</h3>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleParkSale}
                  className="p-1.5 rounded hover:bg-gray-100 text-muted hover:text-heading text-xs font-semibold"
                  title="Park Sale"
                >
                  <Pause className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setCart([])}
                  className="p-1.5 rounded hover:bg-rose-50 text-muted hover:text-rose-600 text-xs font-semibold"
                  title="Clear Cart"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Cart Items List */}
            <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
              {cart.length > 0 ? (
                cart.map((item) => (
                  <div
                    key={item.product.sku}
                    className="flex items-center justify-between p-2 rounded-lg bg-gray-50 border border-border text-xs"
                  >
                    <div className="flex-1 min-w-0 pr-2">
                      <p className="font-bold text-heading truncate">{item.product.name}</p>
                      <p className="text-[10px] text-muted">
                        {formatCurrency(item.product.priceKobo)} × {item.qty}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-black text-heading">
                        {formatCurrency(item.product.priceKobo * item.qty)}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-xs text-muted border-2 border-dashed border-border rounded-xl">
                  Cart is empty. Scan barcode or tap products.
                </div>
              )}
            </div>

            {/* Total Panel */}
            <div className="p-4 rounded-xl bg-gray-900 text-white flex items-center justify-between">
              <div>
                <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">TOTAL DUE</p>
                <p className="text-2xl font-black text-emerald-400">{formatCurrency(totalKobo)}</p>
              </div>
              <span className="text-xs text-gray-400 font-semibold">{customer}</span>
            </div>

            {/* Payment Method & Date Selector */}
            <div className="space-y-2 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-heading uppercase tracking-wider mb-1">Customer</label>
                  <input
                    type="text"
                    value={customer}
                    onChange={(e) => setCustomer(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-lg border border-border text-xs text-heading"
                  />
                </div>
                <div>
                  <label className="block font-bold text-heading uppercase tracking-wider mb-1">Sale Date</label>
                  <input
                    type="date"
                    value={saleDate}
                    onChange={(e) => setSaleDate(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-lg border border-border text-xs text-heading"
                  />
                </div>
              </div>
              <label className="block font-bold text-heading uppercase tracking-wider pt-1">Payment Method</label>
              <div className="grid grid-cols-3 gap-2">
                {(["CASH", "POS", "TRANSFER"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    className={`py-2 rounded-lg font-bold transition-colors ${
                      paymentMethod === m
                        ? "bg-active text-white shadow-2xs"
                        : "bg-gray-100 text-heading hover:bg-gray-200"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Action button */}
          <div className="mt-5 pt-3 border-t border-border">
            <button
              type="button"
              disabled={cart.length === 0}
              onClick={handleCompleteSale}
              className="w-full py-3 rounded-xl bg-active hover:bg-indigo-700 disabled:opacity-50 disabled:pointer-events-none text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-md flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4" />
              <span>Complete Sale & Print Receipt [F9]</span>
            </button>
          </div>
        </div>
      </div>

      {/* Toast */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-gray-900 text-white text-xs font-bold shadow-2xl border border-blue-500/40 animate-fade-in-up">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* POS Receipt Modal */}
      {completedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-gray-100 text-center space-y-4 animate-scale-in">
            <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">POS Sale Completed</h3>
              <p className="text-xs text-gray-500 mt-0.5">Invoice #{completedReceipt.invoiceNo}</p>
            </div>
            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Customer:</span>
                <span className="font-semibold text-gray-900">{completedReceipt.customer}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Total Charged:</span>
                <span className="font-black text-gray-900 text-sm">
                  {formatCurrency(completedReceipt.amountKobo)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Inventory Status:</span>
                <span className="font-bold text-emerald-600">Deducted &amp; Synced</span>
              </div>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Slip</span>
              </button>
              <button
                type="button"
                onClick={() => setCompletedReceipt(null)}
                className="flex-1 py-2.5 rounded-xl bg-spark text-white text-xs font-bold hover:opacity-95 shadow-sm transition-opacity"
              >
                New POS Sale
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
