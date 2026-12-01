"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  ClipboardList,
  Plus,
  ArrowDownLeft,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { ServiceSlug } from "@/lib/constants";
import { SourceBadge } from "@/components/ui/source-badge";
import { usePlatformStore } from "@/lib/platform-store";

interface StockSheetItemRow {
  code: string;
  name: string;
  unit: string;
  opening: number;
  outQty: number;
  inQty: number;
  closing: number;
}

export default function TopBuildersStockSheetPage() {
  const { products: storeProducts } = usePlatformStore();
  const [expandedSheet, setExpandedSheet] = useState<boolean>(true);
  const [showEveryItem, setShowEveryItem] = useState(true);

  const stockItems: StockSheetItemRow[] = useMemo(() => {
    return storeProducts
      .filter((p) => p.source === ServiceSlug.BUILDERS && p.status !== "ARCHIVED")
      .map((p, idx) => ({
        code: p.sku || String(idx + 1).padStart(3, "0"),
        name: p.name,
        unit: "unit",
        opening: p.totalStock || 0,
        outQty: 0,
        inQty: 0,
        closing: p.totalStock || 0,
      }));
  }, [storeProducts]);

  const visibleItems = showEveryItem
    ? stockItems
    : stockItems.filter((i) => i.outQty > 0 || i.inQty > 0 || i.closing <= 10);

  const todayFormatted = useMemo(
    () =>
      new Date().toLocaleDateString("en-NG", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
    []
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-builders" />
            <h1 className="text-2xl font-bold text-heading tracking-tight">
              Stock Sheet
            </h1>
            <SourceBadge source={ServiceSlug.BUILDERS} size="sm" />
          </div>
          <p className="text-xs text-muted mt-0.5">
            Live yard inventory stock sheet synchronized with Top Builders catalog.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/builders/stock/in"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-builders text-white text-xs font-bold hover:bg-builders-dark transition-colors shadow-sm"
          >
            <ArrowDownLeft className="w-4 h-4" />
            <span>Stock In</span>
          </Link>
          <Link
            href="/admin/builders/stock/count"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-border bg-white text-heading text-xs font-bold hover:bg-gray-50 transition-colors shadow-2xs"
          >
            <Plus className="w-4 h-4 text-muted" />
            <span>Record Count</span>
          </Link>
        </div>
      </div>

      {/* Live Daily Stock Sheet */}
      <div className="bg-white rounded-xl border border-border shadow-2xs overflow-hidden">
        <div
          onClick={() => setExpandedSheet(!expandedSheet)}
          className="p-5 flex items-center justify-between cursor-pointer hover:bg-gray-50/70 select-none border-b border-border"
        >
          <div className="flex items-center gap-3.5">
            <span className="font-extrabold text-base text-builders tracking-tight">
              LIVE SHEET
            </span>
            <span className="font-bold text-heading text-sm">{todayFormatted}</span>
            <span className="px-2.5 py-0.5 rounded-full bg-gray-100 text-muted font-semibold text-xs">
              {stockItems.length} Materials Catalogued
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs text-muted">
            {expandedSheet ? (
              <ChevronUp className="w-4 h-4 text-muted" />
            ) : (
              <ChevronDown className="w-4 h-4 text-muted" />
            )}
          </div>
        </div>

        {expandedSheet && (
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between text-xs pb-2 border-b border-border">
              <span className="font-bold text-heading">Physical Count Movement Sheet</span>
              <button
                type="button"
                onClick={() => setShowEveryItem(!showEveryItem)}
                className="font-bold text-builders hover:underline"
              >
                {showEveryItem ? "Show only moved & low stock" : `Show every item (${stockItems.length})`}
              </button>
            </div>

            {visibleItems.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted">
                No building materials added yet.{" "}
                <Link href="/admin/products/new?service=builders" className="text-builders font-bold underline">
                  Add Top Builders Material →
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-border text-muted font-bold text-[11px] uppercase tracking-wider">
                      <th className="py-2.5">Code</th>
                      <th className="py-2.5">Product Name</th>
                      <th className="py-2.5 text-center">Unit</th>
                      <th className="py-2.5 text-right">Opening</th>
                      <th className="py-2.5 text-right text-rose-600">Out</th>
                      <th className="py-2.5 text-right text-emerald-600">In</th>
                      <th className="py-2.5 text-right font-black">Closing</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {visibleItems.map((item) => (
                      <tr key={item.code} className="hover:bg-gray-50/70">
                        <td className="py-2.5 font-bold text-muted">#{item.code}</td>
                        <td className="py-2.5 font-bold text-heading">{item.name}</td>
                        <td className="py-2.5 text-center text-muted">{item.unit}</td>
                        <td className="py-2.5 text-right font-medium text-muted">{item.opening}</td>
                        <td className="py-2.5 text-right font-bold text-rose-600">
                          {item.outQty > 0 ? `-${item.outQty}` : "0"}
                        </td>
                        <td className="py-2.5 text-right font-bold text-emerald-600">
                          {item.inQty > 0 ? `+${item.inQty}` : "0"}
                        </td>
                        <td className="py-2.5 text-right font-extrabold text-heading">
                          {item.closing}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
