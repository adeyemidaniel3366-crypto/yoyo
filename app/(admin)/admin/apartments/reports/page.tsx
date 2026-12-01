"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  BarChart3,
  TrendingUp,
  ArrowLeft,
  Calendar,
  Building2,
  Percent,
  DollarSign,
} from "lucide-react";
import { ServiceSlug } from "@/lib/constants";
import { SourceBadge } from "@/components/ui/source-badge";
import { formatCurrency } from "@/lib/money";
import { usePlatformStore } from "@/lib/platform-store";
import { getApartmentBookings, getApartmentSuites } from "@/lib/apartments-data";

export default function ApartmentReportsPage() {
  const { products: storeProducts, invoices } = usePlatformStore();

  const suites = useMemo(() => {
    const storeApts = storeProducts.filter((p) => p.source === ServiceSlug.APARTMENTS && p.status !== "ARCHIVED");
    if (storeApts.length > 0) return storeApts;
    return getApartmentSuites();
  }, [storeProducts]);

  const bookings = useMemo(() => getApartmentBookings(), []);

  const totalRevenueKobo = useMemo(() => {
    const fromInvoices = invoices
      .filter((i) => i.source === ServiceSlug.APARTMENTS && (i.status === "PAID" || i.status === "CONFIRMED"))
      .reduce((sum, i) => sum + (i.amountKobo || 0), 0);
    const fromBookings = bookings
      .filter((b) => b.paymentStatus === "PAID" || b.paymentStatus === "CONFIRMED")
      .reduce((sum, b) => sum + (b.totalKobo || 0), 0);
    return Math.max(fromInvoices, fromBookings);
  }, [invoices, bookings]);

  const activeUnitsCount = suites.length;
  const bookedUnitsCount = bookings.filter((b) => b.paymentStatus === "PAID" || b.paymentStatus === "CONFIRMED").length;
  const occupancyPct = activeUnitsCount > 0 ? Math.min(100, Math.round((bookedUnitsCount / activeUnitsCount) * 100)) : 0;
  const adrKobo =
    bookedUnitsCount > 0
      ? Math.round(totalRevenueKobo / bookedUnitsCount)
      : suites.length > 0
      ? Math.round(
          suites.reduce(
            (s, p) => s + ("priceKobo" in p ? p.priceKobo : "basePriceKobo" in p ? p.basePriceKobo : 0),
            0
          ) / suites.length
        )
      : 0;
  const revParKobo = activeUnitsCount > 0 ? Math.round(totalRevenueKobo / activeUnitsCount) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link href="/admin/apartments" className="text-xs text-muted hover:text-active flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Apartments Dashboard
            </Link>
          </div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-heading">Apartments Performance &amp; Occupancy Reports</h1>
            <SourceBadge source={ServiceSlug.APARTMENTS} size="sm" />
          </div>
          <p className="text-xs text-muted mt-0.5">
            Key hospitality metrics: RevPAR, Average Daily Rate (ADR), occupancy trends and revenue breakdown.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-border shadow-2xs">
          <p className="text-xs text-muted">Average Occupancy Rate</p>
          <h3 className="text-2xl font-black text-heading mt-1">{occupancyPct}%</h3>
          <p className="text-[11px] text-muted mt-1">{bookedUnitsCount} of {activeUnitsCount} suites active</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-border shadow-2xs">
          <p className="text-xs text-muted">Average Daily Rate (ADR)</p>
          <h3 className="text-2xl font-black text-heading mt-1">{formatCurrency(adrKobo)}</h3>
          <p className="text-[11px] text-muted mt-1">Across {activeUnitsCount} suites</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-border shadow-2xs">
          <p className="text-xs text-muted">RevPAR (Rev per Available Room)</p>
          <h3 className="text-2xl font-black text-apartment mt-1">{formatCurrency(revParKobo)}</h3>
          <p className="text-[11px] text-muted mt-1">Gross / Capacity</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-border shadow-2xs">
          <p className="text-xs text-muted">Total Gross Bookings Revenue</p>
          <h3 className="text-2xl font-black text-heading mt-1">{formatCurrency(totalRevenueKobo)}</h3>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">Live synchronized</p>
        </div>
      </div>

      {/* Revenue Breakdown by Suite Type */}
      <div className="bg-white rounded-2xl border border-border p-6 shadow-2xs space-y-4">
        <h3 className="text-sm font-bold text-heading">Revenue Contribution by Room Category</h3>
        {suites.length === 0 ? (
          <p className="text-xs text-muted py-4">
            No apartment suites or bookings recorded yet. Revenue contribution by suite will appear here as bookings are confirmed.
          </p>
        ) : (
          <div className="space-y-4">
            {suites.map((s) => {
              const rateKobo = "priceKobo" in s ? s.priceKobo : "basePriceKobo" in s ? s.basePriceKobo : 0;
              const suiteRevKobo = bookings
                .filter(
                  (b) =>
                    (b.suiteId === s.id || b.suiteName === s.name) &&
                    (b.paymentStatus === "PAID" || b.paymentStatus === "CONFIRMED")
                )
                .reduce((sum, b) => sum + (b.totalKobo || 0), 0);
              const pct = totalRevenueKobo > 0 ? Math.min(100, Number(((suiteRevKobo / totalRevenueKobo) * 100).toFixed(1))) : 0;
              return (
                <div key={s.id}>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>
                      {s.name} ({formatCurrency(rateKobo)}/night)
                    </span>
                    <span className="font-bold text-heading">
                      {formatCurrency(suiteRevKobo)} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-apartment h-full rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
