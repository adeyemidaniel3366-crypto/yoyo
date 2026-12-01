"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  ExternalLink,
  ArrowRight,
  ArrowUpRight,
  X,
  Check,
  Eye,
  Monitor,
  Tablet,
  Smartphone,
  RotateCw,
  ChevronDown,
  Menu,
  Mail,
  Layers,
  Maximize2,
  Sun,
  Moon,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Application Catalogue Data (Mirrors https://saas.zinotrics.com/ structure
// and connects both live internal routes and external production URLs)
// ---------------------------------------------------------------------------

type AppCategory =
  | "accounting"
  | "inventory"
  | "sales"
  | "ecommerce"
  | "hospitality"
  | "logistics";

type ServiceGroupId = "business" | "web" | "operations";

interface SaasProduct {
  id: string;
  shortTab: string;
  title: string;
  category: AppCategory;
  group: ServiceGroupId;
  label: string;
  icon: string;
  logoUrl: string;
  description: string;
  features: string[];
  tags: string[];
  /** Internal route on this platform for instant live interactive preview & full page launch */
  internalUrl: string;
  /** External live domain from saas.zinotrics.com */
  externalUrl?: string;
  portfolioFeatured?: boolean;
  stats: [
    { label: string; value: string },
    { label: string; value: string },
    { label: string; value: string }
  ];
  chartHeights: [number, number, number, number, number];
}

const SAAS_PRODUCTS: SaasProduct[] = [
  {
    id: "accounting",
    shortTab: "Accounting",
    title: "Accounting and Invoicing SaaS",
    category: "accounting",
    group: "business",
    label: "Accounting & Finance",
    icon: "▤",
    logoUrl: "/logos/billstacks-logo.png",
    description:
      "Manage invoices, expenses, payments and recurring billing through a web-based accounting platform.",
    features: [
      "Invoices & Estimates",
      "Expense tracking",
      "Payment reminders",
      "Recurring billing",
      "FIRS Tax & Financial Reports",
      "Multi-gateway online checkout",
    ],
    tags: ["Invoices", "Expense tracking", "Payment reminders"],
    internalUrl: "/billstacks",
    externalUrl: "https://billstacks.com/",
    portfolioFeatured: true,
    stats: [
      { label: "Invoiced", value: "Auto VAT" },
      { label: "Billing", value: "Recurring" },
      { label: "Gateways", value: "5 Active" },
    ],
    chartHeights: [42, 65, 52, 84, 96],
  },
  {
    id: "inventory",
    shortTab: "Inventory",
    title: "Multi-location Inventory, Accounting & Sales",
    category: "inventory",
    group: "business",
    label: "Business Management",
    icon: "▦",
    logoUrl: "/logos/zino-spark.png",
    description:
      "A sales and inventory solution for coordinating business operations, fast barcode POS, and stock transfers across locations.",
    features: [
      "Sales & POS management",
      "Inventory management",
      "Multi-location workflows",
      "Inter-branch stock transfers",
      "Low-stock alerts",
      "Daily register reconciliation",
    ],
    tags: ["Sales management", "Inventory management", "Multi-location workflows"],
    internalUrl: "/spark",
    externalUrl: "https://sales.zinospark.com/",
    portfolioFeatured: false,
    stats: [
      { label: "Locations", value: "Multi-Shop" },
      { label: "Terminal", value: "Fast POS" },
      { label: "Inventory", value: "Real-Time" },
    ],
    chartHeights: [50, 72, 60, 88, 95],
  },
  {
    id: "single",
    shortTab: "Sales",
    title: "Single-location Sales Management",
    category: "sales",
    group: "business",
    label: "Business Management",
    icon: "▥",
    logoUrl: "/logos/ziontrics-logo.png",
    description:
      "A focused sales management application with dedicated employee, staff operations, and customer login portals.",
    features: [
      "Employee & staff access",
      "Subsidiary role scoping",
      "Customer access",
      "Sales & invoice management",
      "Sensitive figure privacy toggle",
      "Real-time activity logs",
    ],
    tags: ["Employee access", "Customer access", "Sales management"],
    internalUrl: "/staff/login",
    externalUrl: "https://sales.neadstonltd.com/",
    portfolioFeatured: false,
    stats: [
      { label: "Portals", value: "Staff & Admin" },
      { label: "Access", value: "RBAC Scoped" },
      { label: "Ledger", value: "Unified" },
    ],
    chartHeights: [38, 56, 70, 76, 92],
  },
  {
    id: "custom",
    shortTab: "Custom",
    title: "Custom Sales & Yard Management",
    category: "sales",
    group: "business",
    label: "Custom Business Software",
    icon: "⌘",
    logoUrl: "/logos/builders-logo.png",
    description:
      "A tailored application that brings physical daily sales books, numbered stock sheets and cash sales invoices online.",
    features: [
      "Daily sales book",
      "Physical count stock sheet",
      "Cash sales invoices",
      "Debtor credit collection ledger",
      "Waybill & truck stock-in",
      "Owner & manager audit logs",
    ],
    tags: ["Sales book", "Stock sheet", "Cash sales invoices"],
    internalUrl: "/builders",
    externalUrl: "https://dev.topbuildersbest.com/login",
    portfolioFeatured: false,
    stats: [
      { label: "Sales Book", value: "Daily Sheet" },
      { label: "Stock", value: "Reconciled" },
      { label: "Debtors", value: "Tracked" },
    ],
    chartHeights: [45, 62, 58, 82, 94],
  },
  {
    id: "retail",
    shortTab: "Retail",
    title: "Retail Product Catalogue & Ordering",
    category: "ecommerce",
    group: "web",
    label: "E-commerce & Websites",
    icon: "▧",
    logoUrl: "/logos/device-galaxy.png",
    description:
      "An online retail catalogue with dynamic product categories, keyword search, promotional coupons and instant ordering options.",
    features: [
      "Product catalogue",
      "Category navigation",
      "Instant keyword search",
      "Online & bank transfer ordering",
      "Promotional coupon engine",
      "Admin catalog sync",
    ],
    tags: ["Product catalogue", "Category navigation", "Product search"],
    internalUrl: "/shop",
    externalUrl: "https://zionstores.ng/",
    portfolioFeatured: true,
    stats: [
      { label: "Catalogue", value: "Live Sync" },
      { label: "Checkout", value: "Multi-Gateway" },
      { label: "Dispatch", value: "Same-Day" },
    ],
    chartHeights: [40, 68, 55, 85, 98],
  },
  {
    id: "electronics",
    shortTab: "E-commerce",
    title: "Electronics E-commerce Platform",
    category: "ecommerce",
    group: "web",
    label: "E-commerce & Websites",
    icon: "▣",
    logoUrl: "/logos/device-galaxy.png",
    description:
      "An online storefront for electronics with product discovery, technical specification views, shopping cart and customer checkout.",
    features: [
      "Product search & filters",
      "Shop by category dropdowns",
      "Slide-out shopping cart",
      "Multi-gateway card checkout",
      "Order tracking receipts",
      "Verified warranty badges",
    ],
    tags: ["Product search", "Categories", "Shopping cart"],
    internalUrl: "/shop",
    externalUrl: "https://www.devicegalaxy.com/",
    portfolioFeatured: true,
    stats: [
      { label: "Storefront", value: "Device Galaxy" },
      { label: "Payments", value: "Paystack / Card" },
      { label: "Delivery", value: "Nationwide" },
    ],
    chartHeights: [48, 66, 61, 86, 97],
  },
  {
    id: "hospitality",
    shortTab: "Hospitality",
    title: "Serviced Apartment & Booking Management",
    category: "hospitality",
    group: "operations",
    label: "Hospitality Solutions",
    icon: "⌂",
    logoUrl: "/logos/apartments-logo.png",
    description:
      "An accommodation website with luxury suite listings, availability search, online booking requests and digital check-in passes.",
    features: [
      "Suite & room listings",
      "Availability date search",
      "Online booking & card payment",
      "Guest registration & QR pass",
      "Front-desk room status matrix",
      "Automated tax & caution fee math",
    ],
    tags: ["Room listings", "Availability search", "Booking requests"],
    internalUrl: "/apartments",
    externalUrl: "https://zinoapartments.com/",
    portfolioFeatured: true,
    stats: [
      { label: "Property", value: "Luxury Suites" },
      { label: "Bookings", value: "Instant Pass" },
      { label: "Front Desk", value: "Live Rack" },
    ],
    chartHeights: [36, 60, 50, 79, 93],
  },
  {
    id: "logistics",
    shortTab: "Logistics & Security",
    title: "Premises Visitor, Logistics & Operations Hub",
    category: "logistics",
    group: "operations",
    label: "Operations & Security Solutions",
    icon: "⇄",
    logoUrl: "/logos/visitor-management.png",
    description:
      "Digital front-desk visitor check-in kiosk, VIP pre-registration pass verification, and centralized multi-subsidiary command console.",
    features: [
      "Self-service visitor check-in kiosk",
      "VIP appointment pass verification",
      "Host employee routing",
      "Unified Super Admin command center",
      "Cross-company consolidated P&L",
      "Real-time audit trail",
    ],
    tags: ["Visitor kiosk", "Operations console", "Guided demonstration"],
    internalUrl: "/visit",
    externalUrl: "/admin",
    portfolioFeatured: false,
    stats: [
      { label: "Kiosk", value: "QR Pass" },
      { label: "Security", value: "Pre-Register" },
      { label: "Command", value: "6 Subsidiaries" },
    ],
    chartHeights: [44, 59, 64, 80, 91],
  },
];

const SERVICE_TILES = [
  {
    num: "01",
    title: "Custom software development",
    desc: "Business applications tailored to your operational workflows, multi-branch retail, and financial ledgers.",
    wide: true,
    featuredDark: true,
  },
  {
    num: "02",
    title: "Website development",
    desc: "Responsive corporate websites, customer portals and high-contrast digital platforms.",
    wide: false,
    featuredDark: false,
  },
  {
    num: "03",
    title: "E-commerce solutions",
    desc: "Online stores, real-time product catalogues, promotional coupon engines and multi-gateway ordering.",
    wide: false,
    featuredDark: false,
  },
  {
    num: "04",
    title: "Cloud & IT infrastructure",
    desc: "Production hosting, database architecture, deployment pipelines and payment webhook integration.",
    wide: false,
    featuredDark: false,
  },
  {
    num: "05",
    title: "Business automation",
    desc: "Digitise repetitive tasks, automate recurring invoicing, and synchronize inventory across locations.",
    wide: false,
    featuredDark: false,
  },
  {
    num: "06",
    title: "Data analytics & AI",
    desc: "Executive reporting, consolidated P&L analytics, occupancy metrics and intelligent workflows.",
    wide: true,
    featuredDark: false,
  },
];

const INDUSTRIES = [
  { num: "01", title: "Retail & wholesale", desc: "Multi-shop POS sales and real-time stock visibility" },
  { num: "02", title: "Construction & distribution", desc: "Yard stock sheets, waybills and debtor ledgers" },
  { num: "03", title: "Hospitality & real estate", desc: "Serviced apartment suites and front-desk booking platforms" },
  { num: "04", title: "Transport & logistics", desc: "Dispatch tracking and operational coordination" },
  { num: "05", title: "Financial services", desc: "Automated cloud accounting, tax math and reporting" },
  { num: "06", title: "Small & medium enterprises", desc: "Flexible digital business tools built to scale" },
];

const FAQS = [
  {
    q: "Can I preview an application before opening the full page?",
    a: "Yes. Click 'Preview Application' or 'Preview ↗' on any solution card, hero stage, or showcase tab to launch a live interactive preview right on the home screen. You can test the interface in Desktop, Tablet, or Mobile viewports and click 'Open Full Page ↗' whenever you want to launch it on its own full screen.",
  },
  {
    q: "Can I request a custom application for my business?",
    a: "Yes. Describe your workflows and operational requirements in the enquiry section below so we can configure or build a tailored solution.",
  },
  {
    q: "How does staff and admin access control work?",
    a: "Super Admins can issue credentials in Staff Management and scope each staff member to a specific business subsidiary (or grant All Companies access) with privacy toggles for sensitive revenue figures.",
  },
  {
    q: "Which online payment gateways are supported?",
    a: "The platform integrates with Paystack, Flutterwave, Stripe, PayPal, and Razorpay with server-verified webhook and callback settlement.",
  },
  {
    q: "Can existing inventory and accounting systems be integrated?",
    a: "Yes. Products, stock adjustments, POS sales, apartment bookings, and invoices synchronize automatically with the unified platform store and PostgreSQL/Prisma backend.",
  },
];

// ---------------------------------------------------------------------------
// Standalone Ziontrics Brand Logo (Transparent, zero border in Light & Dark)
// ---------------------------------------------------------------------------

function ZiontricsLogo({ dark = false }: { dark?: boolean }) {
  const textColor = dark ? "#FFFFFF" : "#111827";
  const subColor = dark ? "#E5E7EB" : "#374151";
  return (
    <span className="inline-flex items-center gap-2 select-none">
      <span className="inline-flex flex-col items-center leading-none">
        <span
          className="text-[24px] sm:text-[26px] font-medium tracking-[0.03em]"
          style={{ color: textColor }}
        >
          Z<span style={{ color: textColor }}>inotr</span>
          <span className="text-orange-500">i</span>
          <span style={{ color: textColor }}>cs</span>
        </span>
        <span
          className="text-[9.5px] font-normal tracking-[0.055em] mt-1"
          style={{ color: subColor }}
        >
          Advanced Technology
        </span>
      </span>
      <Image
        src="/logos/zinotrics-icon.png"
        alt=""
        width={40}
        height={48}
        className="h-11 w-auto object-contain shrink-0"
        priority
      />
    </span>
  );
}

// ---------------------------------------------------------------------------
// Illustrative Interface Window Component (Orange, OLED Black, White & Gray)
// ---------------------------------------------------------------------------

function IllustrativeArtWindow({
  product,
  large = false,
  dark = true,
}: {
  product: SaasProduct;
  large?: boolean;
  dark?: boolean;
}) {
  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl border p-3.5 sm:p-4 transition-colors ${
        large ? "h-64 sm:h-72" : "h-44"
      } ${
        dark
          ? "border-neutral-800 bg-[#0A0A0A]"
          : "border-neutral-200 bg-neutral-100"
      }`}
    >
      {/* Subtle orange corner glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-orange-500/15 blur-2xl"
      />

      <div
        className={`relative flex h-full flex-col justify-between rounded-lg border p-3 transition-colors ${
          dark
            ? "border-neutral-800 bg-[#000000] shadow-2xl"
            : "border-neutral-200 bg-white shadow-sm"
        }`}
      >
        {/* Window Top Bar with Section Logo */}
        <div
          className={`flex items-center justify-between gap-2 border-b pb-2 ${
            dark ? "border-neutral-800/80" : "border-neutral-200"
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex items-center gap-1 shrink-0">
              <span className="h-2 w-2 rounded-full bg-orange-500" />
              <span
                className={`h-2 w-2 rounded-full ${
                  dark ? "bg-neutral-700" : "bg-neutral-300"
                }`}
              />
              <span
                className={`h-2 w-2 rounded-full ${
                  dark ? "bg-neutral-800" : "bg-neutral-200"
                }`}
              />
            </div>
            <div
              className={`flex h-6 w-14 shrink-0 items-center justify-center overflow-hidden rounded border px-1 py-0.5 ${
                dark
                  ? "border-neutral-700 bg-white"
                  : "border-neutral-200 bg-neutral-50"
              }`}
            >
              <Image
                src={product.logoUrl}
                alt={product.title}
                width={56}
                height={24}
                className="h-full w-full object-contain"
              />
            </div>
            <span
              className={`truncate text-[10px] font-extrabold tracking-tight ${
                dark ? "text-white" : "text-neutral-900"
              }`}
            >
              {product.title}
            </span>
          </div>
          <span className="shrink-0 rounded-full border border-orange-500/30 bg-orange-500/10 px-2 py-0.5 text-[8px] font-black uppercase tracking-wider text-orange-500">
            LIVE MODULE
          </span>
        </div>

        {/* 3 Mini Stat Boxes */}
        <div className="my-2 grid grid-cols-3 gap-2">
          {product.stats.map((st) => (
            <div
              key={st.label}
              className={`rounded-md border p-2 ${
                dark
                  ? "border-neutral-800/90 bg-[#111111]"
                  : "border-neutral-200 bg-neutral-50"
              }`}
            >
              <span
                className={`block text-[8px] font-semibold uppercase tracking-wider ${
                  dark ? "text-white" : "text-neutral-600"
                }`}
              >
                {st.label}
              </span>
              <strong
                className={`mt-0.5 block truncate text-[11px] sm:text-xs font-black ${
                  dark ? "text-white" : "text-neutral-900"
                }`}
              >
                {st.value}
              </strong>
            </div>
          ))}
        </div>

        {/* Bottom Skeleton Lines + Orange Bar Chart */}
        <div className="flex items-end justify-between gap-3 pt-1">
          <div className="flex-1 space-y-1.5">
            <div
              className={`h-1.5 w-full rounded-full ${
                dark ? "bg-neutral-800" : "bg-neutral-200"
              }`}
            />
            <div
              className={`h-1.5 w-4/5 rounded-full ${
                dark ? "bg-neutral-800/70" : "bg-neutral-200/70"
              }`}
            />
            <div className="h-1.5 w-2/3 rounded-full bg-orange-500/40" />
          </div>

          <div
            className={`flex items-end gap-1 ${
              large ? "h-16 w-28" : "h-10 w-20"
            }`}
          >
            {product.chartHeights.map((h, i) => (
              <span
                key={i}
                style={{ height: `${h}%` }}
                className={`flex-1 rounded-t ${
                  i === product.chartHeights.length - 1
                    ? "bg-orange-500"
                    : i === product.chartHeights.length - 2
                    ? "bg-orange-500/70"
                    : dark
                    ? "bg-neutral-700"
                    : "bg-neutral-300"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Home Page Component
// ---------------------------------------------------------------------------

export default function ZinotricsStyleHomePage() {
  // Theme mode: false = Clean Light Mode by default, true = Full OLED Black Mode
  const [oledDarkMode, setOledDarkMode] = useState(false);

  // Mobile nav menu & dropdowns
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<"solutions" | "services" | null>(null);

  // Hero interactive product stage selection
  const [heroProductId, setHeroProductId] = useState<string>("accounting");

  // Interactive Showcase section selection
  const [showcaseProductId, setShowcaseProductId] = useState<string>("accounting");

  // Catalogue filter & search state
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Application Overview Details Modal ("Explore features")
  const [detailProduct, setDetailProduct] = useState<SaasProduct | null>(null);

  // Live Application Preview Modal ("Preview Application ↗")
  const [previewProduct, setPreviewProduct] = useState<SaasProduct | null>(null);
  const [previewViewport, setPreviewViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [previewSourceMode, setPreviewSourceMode] = useState<"internal" | "external">("internal");
  const [iframeKey, setIframeKey] = useState<number>(0);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  // Quote / Enquiry form state
  const [quoteName, setQuoteName] = useState("");
  const [quoteEmail, setQuoteEmail] = useState("");
  const [quoteService, setQuoteService] = useState("General enquiry");
  const [quoteMessage, setQuoteMessage] = useState("");
  const [quoteSubmitted, setQuoteSubmitted] = useState(false);

  const heroProduct = useMemo(
    () => SAAS_PRODUCTS.find((p) => p.id === heroProductId) || SAAS_PRODUCTS[0],
    [heroProductId]
  );

  const showcaseProduct = useMemo(
    () => SAAS_PRODUCTS.find((p) => p.id === showcaseProductId) || SAAS_PRODUCTS[0],
    [showcaseProductId]
  );

  const filteredProducts = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    return SAAS_PRODUCTS.filter((p) => {
      const matchesFilter =
        activeFilter === "all" ||
        p.category === activeFilter ||
        p.group === activeFilter;
      const matchesSearch =
        !term ||
        [p.title, p.label, p.description, ...p.features, ...p.tags]
          .join(" ")
          .toLowerCase()
          .includes(term);
      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, searchQuery]);

  const portfolioProducts = useMemo(
    () => SAAS_PRODUCTS.filter((p) => p.portfolioFeatured),
    []
  );

  // Close overlays on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDetailProduct(null);
        setPreviewProduct(null);
        setOpenDropdown(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Open Live Application Preview on the Home Screen
  const handleOpenPreview = (product: SaasProduct) => {
    setDetailProduct(null);
    setPreviewProduct(product);
    setPreviewSourceMode("internal");
    setPreviewViewport("desktop");
    setIframeKey((k) => k + 1);
  };

  // Pre-fill enquiry service and scroll to #contact
  const handleEnquireService = (serviceName: string) => {
    setDetailProduct(null);
    setPreviewProduct(null);
    setQuoteService(serviceName);
    const el = document.getElementById("contact");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setQuoteSubmitted(true);
    const subject = encodeURIComponent(`Ziontrics Enquiry: ${quoteService}`);
    const body = encodeURIComponent(
      `Name: ${quoteName}\nEmail: ${quoteEmail}\nService: ${quoteService}\n\n${quoteMessage}`
    );
    window.location.href = `mailto:zinosparkng@gmail.com?subject=${subject}&body=${body}`;
    setTimeout(() => setQuoteSubmitted(false), 4000);
  };

  const activePreviewUrl = useMemo(() => {
    if (!previewProduct) return "about:blank";
    if (previewSourceMode === "external" && previewProduct.externalUrl) {
      return previewProduct.externalUrl;
    }
    return previewProduct.internalUrl;
  }, [previewProduct, previewSourceMode]);

  return (
    <div
      className={`min-h-screen font-sans selection:bg-orange-500 selection:text-white transition-colors duration-200 ${oledDarkMode
        ? "bg-[#000000] text-white"
        : "bg-white text-neutral-900"
        }`}
    >
      {/* ─── 01. STICKY HEADER / NAVBAR ─── */}
      <header
        className={`sticky top-0 z-40 h-[76px] border-b backdrop-blur-md transition-colors ${oledDarkMode
          ? "border-neutral-800 bg-[#000000]/95 text-white"
          : "border-neutral-200 bg-white/95 text-neutral-900"
          }`}
      >
        <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-6">
          {/* Brand Logo */}
          <a
            href="#home"
            className="inline-flex items-center group focus:outline-none"
            aria-label="Ziontrics Home"
          >
            <ZiontricsLogo dark={oledDarkMode} />
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-[13px] font-semibold">
            <a
              href="#home"
              className="hover:text-orange-500 transition-colors"
            >
              Home
            </a>

            {/* Solutions Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown(openDropdown === "solutions" ? null : "solutions")
                }
                className="inline-flex items-center gap-1 hover:text-orange-500 transition-colors cursor-pointer"
              >
                <span>Solutions</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              {openDropdown === "solutions" && (
                <div
                  onMouseLeave={() => setOpenDropdown(null)}
                  className={`absolute left-0 top-8 w-60 rounded-xl border p-2.5 shadow-2xl grid gap-1 ${oledDarkMode
                    ? "border-neutral-800 bg-[#0A0A0A] text-white"
                    : "border-neutral-200 bg-white text-neutral-900"
                    }`}
                >
                  <a
                    href="#showcase"
                    onClick={() => setOpenDropdown(null)}
                    className="rounded-lg px-3 py-2 text-xs font-semibold hover:bg-orange-500/10 hover:text-orange-500"
                  >
                    Interactive showcase
                  </a>
                  <a
                    href="#applications"
                    onClick={() => setOpenDropdown(null)}
                    className="rounded-lg px-3 py-2 text-xs font-semibold hover:bg-orange-500/10 hover:text-orange-500"
                  >
                    All applications
                  </a>
                  <a
                    href="#industries"
                    onClick={() => setOpenDropdown(null)}
                    className="rounded-lg px-3 py-2 text-xs font-semibold hover:bg-orange-500/10 hover:text-orange-500"
                  >
                    Industries we serve
                  </a>
                </div>
              )}
            </div>

            {/* Services Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown(openDropdown === "services" ? null : "services")
                }
                className="inline-flex items-center gap-1 hover:text-orange-500 transition-colors cursor-pointer"
              >
                <span>Services</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              {openDropdown === "services" && (
                <div
                  onMouseLeave={() => setOpenDropdown(null)}
                  className={`absolute left-0 top-8 w-60 rounded-xl border p-2.5 shadow-2xl grid gap-1 ${oledDarkMode
                    ? "border-neutral-800 bg-[#0A0A0A] text-white"
                    : "border-neutral-200 bg-white text-neutral-900"
                    }`}
                >
                  <a
                    href="#services"
                    onClick={() => setOpenDropdown(null)}
                    className="rounded-lg px-3 py-2 text-xs font-semibold hover:bg-orange-500/10 hover:text-orange-500"
                  >
                    Technology services
                  </a>
                  <a
                    href="#how"
                    onClick={() => setOpenDropdown(null)}
                    className="rounded-lg px-3 py-2 text-xs font-semibold hover:bg-orange-500/10 hover:text-orange-500"
                  >
                    Our process
                  </a>
                  <a
                    href="#faq"
                    onClick={() => setOpenDropdown(null)}
                    className="rounded-lg px-3 py-2 text-xs font-semibold hover:bg-orange-500/10 hover:text-orange-500"
                  >
                    FAQs
                  </a>
                </div>
              )}
            </div>

            <a
              href="#portfolio"
              className="hover:text-orange-500 transition-colors"
            >
              Portfolio
            </a>
            <a
              href="#about"
              className="hover:text-orange-500 transition-colors"
            >
              About
            </a>
            <Link
              href="/login"
              className="hover:text-orange-500 transition-colors"
            >
              Admin Login
            </Link>
            <Link
              href="/staff/login"
              className="hover:text-orange-500 transition-colors"
            >
              Staff Portal
            </Link>
          </nav>

          {/* Right Header Controls */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setOledDarkMode((prev) => !prev)}
              aria-label="Toggle OLED dark mode"
              title={oledDarkMode ? "Switch to Light Mode" : "Switch to Full OLED Black Mode"}
              className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors cursor-pointer ${oledDarkMode
                ? "border-neutral-700 bg-neutral-900 text-orange-400 hover:border-orange-500"
                : "border-neutral-300 bg-neutral-100 text-neutral-800 hover:border-orange-500"
                }`}
            >
              {oledDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <a
              href="#contact"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition-all hover:-translate-y-0.5"
            >
              <span>Get a quote</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className={`md:hidden rounded-lg border p-2 ${oledDarkMode
                ? "border-neutral-800 bg-neutral-900 text-white"
                : "border-neutral-200 bg-white text-neutral-900"
                }`}
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            className={`md:hidden border-b px-5 py-4 space-y-2.5 text-sm font-semibold shadow-2xl ${oledDarkMode
              ? "border-neutral-800 bg-[#000000] text-white"
              : "border-neutral-200 bg-white text-neutral-900"
              }`}
          >
            <a href="#home" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 hover:text-orange-500">
              Home
            </a>
            <a href="#showcase" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 hover:text-orange-500">
              Interactive Showcase
            </a>
            <a href="#applications" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 hover:text-orange-500">
              All Applications
            </a>
            <a href="#services" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 hover:text-orange-500">
              Technology Services
            </a>
            <a href="#portfolio" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 hover:text-orange-500">
              Portfolio
            </a>
            <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800/20 flex flex-wrap gap-2">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex-1 text-center rounded-lg border py-2 text-xs font-bold ${oledDarkMode
                  ? "bg-[#000000] text-white border-neutral-800"
                  : "bg-neutral-100 text-neutral-900 border-neutral-300"
                  }`}
              >
                Admin Login
              </Link>
              <Link
                href="/staff/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center rounded-lg bg-orange-500 text-white py-2 text-xs font-bold"
              >
                Staff Portal
              </Link>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* ─── 02. HERO & INTERACTIVE PRODUCT STAGE ─── */}
        <section
          id="home"
          className={`relative overflow-hidden pt-20 border-b transition-colors ${oledDarkMode
            ? "bg-[#000000] text-white border-neutral-800"
            : "bg-white text-neutral-900 border-neutral-200"
            }`}
        >
          {/* Radial Orange Ambient Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 bottom-0 -translate-x-1/2 h-[420px] w-[960px] rounded-full bg-orange-500/15 blur-[130px]"
          />

          <div className="relative z-10 mx-auto max-w-[1200px] px-5 sm:px-6">
            {/* Centered Hero Intro */}
            <div className="mx-auto max-w-[850px] text-center">
              <div
                className={`inline-flex items-center gap-2.5 text-[11px] font-extrabold uppercase tracking-[1.8px] ${oledDarkMode ? "text-white" : "text-neutral-700"
                  }`}
              >
                <span className="h-2 w-2 rounded-full bg-orange-500 shadow-[0_0_0_5px_rgba(249,115,22,0.2)]" />
                <span>ZIONTRICS / ADVANCED TECHNOLOGY &amp; BUSINESS SUITE</span>
              </div>

              <h1
                style={{ color: oledDarkMode ? "#FFFFFF" : "#111827" }}
                className={`my-6 text-4xl sm:text-6xl md:text-[76px] font-black tracking-[-0.055em] leading-[1.02] ${oledDarkMode ? "text-white" : "text-neutral-900"
                  }`}
              >
                Technology built
                <br />
                around <span className="text-orange-500">your business.</span>
              </h1>

              <p
                className={`mx-auto max-w-[650px] text-base sm:text-[17px] leading-relaxed ${oledDarkMode ? "text-white" : "text-neutral-700"
                  }`}
              >
                Business software, digital commerce and custom technology solutions. Preview any live application right on this screen before launching it full-page.
              </p>

              <div className="mt-8 mb-14 flex flex-wrap items-center justify-center gap-3.5">
                <a
                  href="#applications"
                  className="inline-flex items-center gap-2 rounded-lg bg-orange-500 hover:bg-orange-600 px-5 py-3.5 text-xs sm:text-sm font-extrabold text-white shadow-lg shadow-orange-500/20 transition-all hover:-translate-y-0.5"
                >
                  <span>Discover our applications</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#portfolio"
                  className={`inline-flex items-center gap-2 rounded-lg border px-5 py-3.5 text-xs sm:text-sm font-bold transition-all ${oledDarkMode
                    ? "border-neutral-700 bg-[#0A0A0A] hover:border-orange-500 hover:text-orange-400 text-white"
                    : "border-neutral-300 bg-white hover:border-orange-500 hover:text-orange-600 text-neutral-900"
                    }`}
                >
                  <span>Explore our work</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <a
                  href="https://sales.estoworld.com/login"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 rounded-lg border px-4 py-3.5 text-xs sm:text-sm font-bold transition-all ${oledDarkMode
                    ? "border-orange-500/40 bg-[#0A0A0A] hover:border-orange-500 hover:text-orange-400 text-white"
                    : "border-orange-500/40 bg-orange-50/60 hover:border-orange-500 hover:bg-orange-500 hover:text-white text-neutral-900"
                    }`}
                >
                  <span>Estoworld Sales</span>
                  <ExternalLink className="h-3.5 w-3.5 text-orange-500" />
                </a>
                <a
                  href="https://sales.neadstonltd.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 rounded-lg border px-4 py-3.5 text-xs sm:text-sm font-bold transition-all ${oledDarkMode
                    ? "border-orange-500/40 bg-[#0A0A0A] hover:border-orange-500 hover:text-orange-400 text-white"
                    : "border-orange-500/40 bg-orange-50/60 hover:border-orange-500 hover:bg-orange-500 hover:text-white text-neutral-900"
                    }`}
                >
                  <span>Neadston Ltd Sales</span>
                  <ExternalLink className="h-3.5 w-3.5 text-orange-500" />
                </a>
              </div>
            </div>

            {/* Docked Interactive Product Stage (Matches saas.zinotrics.com .product-stage) */}
            <div
              className={`mx-auto max-w-[1040px] overflow-hidden rounded-t-2xl border border-b-0 shadow-[0_0_90px_rgba(249,115,22,0.08)] text-left ${oledDarkMode
                ? "border-neutral-800 bg-[#0A0A0A]"
                : "border-neutral-200 bg-white"
                }`}
            >
              {/* Stage Top Chrome Bar */}
              <div
                className={`flex items-center justify-between border-b px-5 py-3.5 text-xs ${oledDarkMode
                  ? "border-neutral-800 bg-[#050505] text-white"
                  : "border-neutral-200 bg-neutral-100 text-neutral-700"
                  }`}
              >
                <span
                  className={`inline-flex items-center gap-2 font-bold ${oledDarkMode ? "text-white" : "text-neutral-900"
                    }`}
                >
                  <span className="text-orange-500">◈</span> Ziontrics Workspace
                </span>
                <span
                  className={`font-mono text-[11px] ${oledDarkMode ? "text-white" : "text-neutral-600"
                    }`}
                >
                  Interactive product tour · Click any application to preview
                </span>
              </div>

              {/* Stage 2-Column Body */}
              <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] min-h-[340px]">
                {/* Left Sidebar Product Switcher */}
                <aside
                  aria-label="Choose a product"
                  className={`flex md:grid md:content-start gap-1.5 overflow-x-auto border-b md:border-b-0 md:border-r p-3.5 ${oledDarkMode
                    ? "border-neutral-800 bg-[#050505]"
                    : "border-neutral-200 bg-neutral-50"
                    }`}
                >
                  {SAAS_PRODUCTS.map((p) => {
                    const active = p.id === heroProduct.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setHeroProductId(p.id)}
                        aria-pressed={active}
                        className={`flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2.5 text-left text-xs font-bold transition-all cursor-pointer ${active
                          ? "bg-orange-500 text-white shadow-sm"
                          : oledDarkMode
                            ? "text-white hover:bg-neutral-900 hover:text-white"
                            : "text-neutral-700 hover:bg-neutral-200/70 hover:text-neutral-900"
                          }`}
                      >
                        <span className={active ? "text-white" : "text-orange-500"}>
                          {p.icon}
                        </span>
                        <span>{p.shortTab}</span>
                      </button>
                    );
                  })}
                </aside>

                {/* Right Stage Active Application Preview */}
                <div
                  className={`p-5 sm:p-7 flex flex-col justify-between gap-4 ${oledDarkMode ? "bg-[#0A0A0A]" : "bg-white"
                    }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange-500">
                        {heroProduct.label}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-mono ${oledDarkMode
                          ? "border-neutral-800 bg-[#000000] text-white"
                          : "border-neutral-200 bg-neutral-100 text-neutral-700"
                          }`}
                      >
                        Route: {heroProduct.internalUrl}
                      </span>
                    </div>
                    <h3
                      style={{ color: oledDarkMode ? "#FFFFFF" : "#111827" }}
                      className={`mt-1.5 text-xl sm:text-2xl font-black ${oledDarkMode ? "text-white" : "text-neutral-900"
                        }`}
                    >
                      {heroProduct.title}
                    </h3>
                    <p
                      className={`mt-1 text-xs sm:text-[13px] leading-relaxed ${oledDarkMode ? "text-white" : "text-neutral-700"
                        }`}
                    >
                      {heroProduct.description}
                    </p>
                  </div>

                  {/* Illustrative UI Concept Window */}
                  <IllustrativeArtWindow product={heroProduct} dark={oledDarkMode} />

                  {/* Stage Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => handleOpenPreview(heroProduct)}
                      className="inline-flex items-center gap-2 rounded-lg bg-orange-500 hover:bg-orange-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition-all cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Preview Application ↗</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDetailProduct(heroProduct)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer ${oledDarkMode
                        ? "border-neutral-700 bg-[#141414] hover:border-orange-500 text-white"
                        : "border-neutral-300 bg-neutral-100 hover:border-orange-500 text-neutral-900"
                        }`}
                    >
                      <span>Explore features</span>
                    </button>

                    <Link
                      href={heroProduct.internalUrl}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2.5 text-xs font-bold transition-colors ml-auto ${oledDarkMode
                        ? "border-neutral-800 bg-[#000000] hover:border-neutral-600 text-white hover:text-white"
                        : "border-neutral-300 bg-white hover:border-orange-500 text-neutral-900"
                        }`}
                    >
                      <span>Open Full Page</span>
                      <ArrowRight className="h-3.5 w-3.5 text-orange-500" />
                    </Link>
                  </div>
                </div>
              </div>

              {/* Stage Bottom Bar */}
              <div
                className={`flex flex-wrap items-center justify-between gap-2 border-t px-5 py-2.5 text-[11px] ${oledDarkMode
                  ? "border-neutral-800 bg-[#050505] text-white"
                  : "border-neutral-200 bg-neutral-100 text-neutral-700"
                  }`}
              >
                <span>
                  Click <strong className="text-orange-500">“Preview Application ↗”</strong> to test the live web page directly on this home screen
                </span>
                <span>Orange · OLED Black · White · Gray</span>
              </div>
            </div>
          </div>
        </section>

        {/* ─── 03. SOLUTIONS TRUST BAR ─── */}
        <div
          className={`border-b transition-colors ${oledDarkMode
            ? "border-neutral-800 bg-[#0A0A0A]"
            : "border-neutral-200 bg-[#F5F5F5]"
            }`}
        >
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-6">
            <div
              className={`text-[11px] font-extrabold uppercase tracking-wider ${oledDarkMode ? "text-white" : "text-neutral-800"
                }`}
            >
              Solutions for everyday operations
            </div>
            {[
              { icon: "▦", label: "Inventory & POS" },
              { icon: "▤", label: "Accounting" },
              { icon: "▣", label: "Retail & E-commerce" },
              { icon: "⌂", label: "Hospitality" },
              { icon: "⇄", label: "Materials & Logistics" },
            ].map((item) => (
              <div
                key={item.label}
                className={`flex items-center gap-2 text-xs font-extrabold ${oledDarkMode ? "text-white" : "text-neutral-800"
                  }`}
              >
                <span className="text-base text-orange-500">{item.icon}</span>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ─── 04. WHAT WE DO — TECHNOLOGY SERVICES BENTO GRID ─── */}
        <section id="services" className="py-20 sm:py-24">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-6">
            <div className="mb-10">
              <div className="text-[11px] font-extrabold uppercase tracking-[1.5px] text-orange-500">
                WHAT WE DO
              </div>
              <h2
                style={{ color: oledDarkMode ? "#FFFFFF" : undefined }}
                className={`mt-2 text-3xl sm:text-5xl font-black tracking-[-0.04em] ${oledDarkMode ? "text-white" : "text-neutral-900"
                  }`}
              >
                Technology that moves business forward.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {SERVICE_TILES.map((tile) => (
                <article
                  key={tile.num}
                  className={`flex min-h-[220px] flex-col justify-between rounded-2xl border p-7 transition-all hover:-translate-y-1 ${tile.wide ? "md:col-span-2" : ""
                    } ${oledDarkMode
                      ? tile.featuredDark
                        ? "border-neutral-800 bg-[#000000] text-white shadow-xl"
                        : "border-neutral-800 bg-[#0A0A0A] text-white hover:border-orange-500/60"
                      : tile.featuredDark
                        ? "border-orange-200 bg-orange-50/50 text-neutral-900 shadow-sm hover:border-orange-500"
                        : "border-neutral-200 bg-white text-neutral-900 hover:border-orange-500"
                    }`}
                >
                  <div>
                    <span className="text-xs font-extrabold text-orange-500">
                      {tile.num}
                    </span>
                    <h3
                      style={{
                        color: oledDarkMode ? "#FFFFFF" : "#111827",
                      }}
                      className={`mt-3 text-xl font-black tracking-tight ${oledDarkMode ? "text-white" : "text-neutral-900"
                        }`}
                    >
                      {tile.title}
                    </h3>
                    <p
                      className={`mt-2 text-sm leading-relaxed ${oledDarkMode
                        ? "text-white"
                        : "text-neutral-700"
                        }`}
                    >
                      {tile.desc}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleEnquireService(tile.title)}
                    className="mt-5 inline-flex items-center gap-1.5 text-xs font-extrabold text-orange-500 hover:text-orange-400 cursor-pointer self-start"
                  >
                    <span>Discuss your project ↗</span>
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ─── 05. EXPLORE THE EXPERIENCE — INTERACTIVE SHOWCASE ─── */}
        <section
          id="showcase"
          className={`py-20 sm:py-24 border-y transition-colors ${oledDarkMode
            ? "bg-[#000000] text-white border-neutral-800"
            : "bg-neutral-50 text-neutral-900 border-neutral-200"
            }`}
        >
          <div className="mx-auto max-w-[1200px] px-5 sm:px-6">
            <div className="mb-6">
              <div className="text-[11px] font-extrabold uppercase tracking-[1.5px] text-orange-500">
                EXPLORE THE EXPERIENCE
              </div>
              <h2
                style={{ color: oledDarkMode ? "#FFFFFF" : "#111827" }}
                className={`mt-2 text-3xl sm:text-5xl font-black tracking-[-0.04em] ${oledDarkMode ? "text-white" : "text-neutral-900"
                  }`}
              >
                One platform. Many possibilities.
              </h2>
            </div>

            {/* Pill Tabs */}
            <div
              role="group"
              aria-label="Choose application"
              className="my-6 flex flex-wrap gap-2"
            >
              {SAAS_PRODUCTS.map((p) => {
                const active = p.id === showcaseProduct.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setShowcaseProductId(p.id)}
                    aria-pressed={active}
                    className={`rounded-full border px-4 py-2.5 text-xs font-extrabold transition-all cursor-pointer ${active
                      ? "border-orange-500 bg-orange-500 text-white shadow-md shadow-orange-500/20"
                      : oledDarkMode
                        ? "border-neutral-700 bg-transparent text-white hover:border-orange-500 hover:text-white"
                        : "border-neutral-300 bg-white text-neutral-800 hover:border-orange-500 hover:text-orange-600"
                      }`}
                  >
                    {p.shortTab}
                  </button>
                );
              })}
            </div>

            {/* Split Showcase Panel */}
            <div
              className={`grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] items-center gap-8 rounded-2xl border p-6 sm:p-9 ${oledDarkMode
                ? "border-neutral-800 bg-[#0A0A0A]"
                : "border-neutral-200 bg-white shadow-sm"
                }`}
            >
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[1.6px] text-orange-500">
                  <span className="h-2 w-2 rounded-full bg-orange-500" />
                  <span>{showcaseProduct.label}</span>
                </div>

                <h3
                  style={{ color: oledDarkMode ? "#FFFFFF" : "#111827" }}
                  className={`text-2xl sm:text-3xl font-black ${oledDarkMode ? "text-white" : "text-neutral-900"
                    }`}
                >
                  {showcaseProduct.title}
                </h3>

                <p
                  className={`text-sm leading-relaxed ${oledDarkMode ? "text-white" : "text-neutral-700"
                    }`}
                >
                  {showcaseProduct.description}
                </p>

                <ul
                  className={`grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-xs sm:text-sm ${oledDarkMode ? "text-white" : "text-neutral-800"
                    }`}
                >
                  {showcaseProduct.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-500/15 text-orange-500 text-xs font-black">
                        ✓
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => handleOpenPreview(showcaseProduct)}
                    className="inline-flex items-center gap-2 rounded-lg bg-orange-500 hover:bg-orange-600 px-5 py-3 text-xs font-extrabold text-white shadow-md transition-all cursor-pointer"
                  >
                    <Eye className="h-4 w-4" />
                    <span>Launch preview ↗</span>
                  </button>

                  <Link
                    href={showcaseProduct.internalUrl}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-3 text-xs font-bold transition-colors ${oledDarkMode
                      ? "border-neutral-600 hover:border-white text-white"
                      : "border-neutral-300 bg-white hover:border-orange-500 text-neutral-900"
                      }`}
                  >
                    <span>Open Full Page ↗</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleEnquireService(showcaseProduct.title)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-3 text-xs font-bold transition-colors cursor-pointer ${oledDarkMode
                      ? "border-neutral-800 bg-[#141414] hover:border-orange-500 text-white hover:text-white"
                      : "border-neutral-300 bg-neutral-100 hover:border-orange-500 text-neutral-900"
                      }`}
                  >
                    <span>Enquire</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <IllustrativeArtWindow product={showcaseProduct} large dark={oledDarkMode} />
                <div
                  className={`flex items-center justify-between text-[11px] px-1 ${oledDarkMode ? "text-white" : "text-neutral-700"
                    }`}
                >
                  <span>Interactive application preview ready</span>
                  <button
                    type="button"
                    onClick={() => handleOpenPreview(showcaseProduct)}
                    className="font-bold text-orange-500 hover:underline cursor-pointer"
                  >
                    Click to interact with live page →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── 06. APPLICATION CATALOGUE & COLLECTION (#applications) ─── */}
        <section
          id="applications"
          className={`py-20 sm:py-24 transition-colors ${oledDarkMode ? "bg-[#050505]" : "bg-[#F5F5F5]"
            }`}
        >
          <div className="mx-auto max-w-[1200px] px-5 sm:px-6">
            {/* Section Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-[1.5px] text-orange-500">
                  THE ZIONTRICS COLLECTION
                </div>
                <h2
                  style={{ color: oledDarkMode ? "#FFFFFF" : undefined }}
                  className={`mt-2 text-3xl sm:text-5xl font-black tracking-[-0.04em] ${oledDarkMode ? "text-white" : "text-neutral-900"
                    }`}
                >
                  Explore our solutions &amp; projects
                </h2>
              </div>
              <p
                className={`max-w-[510px] text-sm leading-relaxed ${oledDarkMode ? "text-white" : "text-neutral-700"
                  }`}
              >
                Browse our applications by industry or business need. Preview any live web page directly on this home screen before opening it on its own full page.
              </p>
            </div>

            {/* 3 Service Group Filter Cards (Matches saas.zinotrics.com #serviceGroups) */}
            <div className="my-6 grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                {
                  group: "business",
                  title: "Business Management Software",
                  sub: "Accounting, inventory and sales",
                },
                {
                  group: "web",
                  title: "E-commerce & Website Development",
                  sub: "Online stores and product catalogues",
                },
                {
                  group: "operations",
                  title: "Logistics, Hospitality & Security",
                  sub: "Operational and booking platforms",
                },
              ].map((g) => {
                const active = activeFilter === g.group;
                return (
                  <button
                    key={g.group}
                    type="button"
                    onClick={() =>
                      setActiveFilter(activeFilter === g.group ? "all" : g.group)
                    }
                    className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${active
                      ? oledDarkMode
                        ? "border-orange-500 bg-[#000000] text-white shadow-md"
                        : "border-orange-500 bg-orange-500 text-white shadow-md"
                      : oledDarkMode
                        ? "border-neutral-800 bg-[#0A0A0A] text-white hover:border-orange-500/60"
                        : "border-neutral-200 bg-white text-neutral-900 hover:border-neutral-400"
                      }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold">{g.title}</span>
                      <span
                        className={`h-2 w-2 rounded-full ${active
                          ? oledDarkMode
                            ? "bg-orange-500"
                            : "bg-white"
                          : oledDarkMode
                            ? "bg-white"
                            : "bg-neutral-400"
                          }`}
                      />
                    </div>
                    <small
                      className={`mt-1.5 block text-xs ${active
                        ? "text-white"
                        : oledDarkMode
                          ? "text-white"
                          : "text-neutral-700"
                        }`}
                    >
                      {g.sub}
                    </small>
                  </button>
                );
              })}
            </div>

            {/* Search & Category Filter Pills Toolbar */}
            <div className="my-7 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search
                  className={`h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${oledDarkMode ? "text-white" : "text-neutral-500"
                    }`}
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search applications or features…"
                  aria-label="Search applications"
                  className={`w-full rounded-xl border py-3 pl-10 pr-4 text-xs font-medium focus:outline-none focus:border-orange-500 ${oledDarkMode
                    ? "border-neutral-800 bg-[#0A0A0A] text-white placeholder:text-neutral-400"
                    : "border-neutral-300 bg-white text-neutral-900 placeholder:text-neutral-500"
                    }`}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { id: "all", label: "All solutions" },
                  { id: "accounting", label: "Accounting" },
                  { id: "inventory", label: "Inventory" },
                  { id: "sales", label: "Sales" },
                  { id: "ecommerce", label: "E-commerce" },
                  { id: "hospitality", label: "Hospitality" },
                  { id: "logistics", label: "Logistics & Security" },
                ].map((f) => {
                  const active = activeFilter === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setActiveFilter(f.id)}
                      className={`rounded-full border px-3.5 py-2 text-[11px] font-extrabold transition-all cursor-pointer ${active
                        ? "border-orange-500 bg-orange-500 text-white"
                        : oledDarkMode
                          ? "border-neutral-800 bg-[#0A0A0A] text-white hover:border-orange-500"
                          : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-900 hover:bg-neutral-900 hover:text-white"
                        }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4-Column Application Cards Grid (Matches saas.zinotrics.com .catalogue .grid) */}
            {filteredProducts.length === 0 ? (
              <div
                className={`rounded-2xl border p-12 text-center text-sm ${oledDarkMode
                  ? "border-neutral-800 bg-[#0A0A0A] text-white"
                  : "border-neutral-200 bg-white text-neutral-700"
                  }`}
              >
                No applications match your search. Try another keyword or category.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {filteredProducts.map((p) => (
                  <article
                    key={p.id}
                    className={`flex flex-col overflow-hidden rounded-2xl border transition-all duration-200 hover:-translate-y-1 hover:shadow-xl ${oledDarkMode
                      ? "border-neutral-800 bg-[#0A0A0A] hover:border-orange-500/60"
                      : "border-neutral-200 bg-white hover:border-orange-500"
                      }`}
                  >
                    {/* Top Logo Header Band */}
                    <div
                      className={`flex h-20 items-center justify-between px-4 border-b ${oledDarkMode
                        ? "bg-[#111111] border-neutral-800"
                        : "bg-neutral-100 border-neutral-200/80"
                        }`}
                    >
                      <div
                        className={`flex h-12 w-24 items-center justify-center overflow-hidden rounded-xl border p-1.5 shadow-sm ${oledDarkMode
                          ? "border-neutral-700 bg-white"
                          : "border-neutral-200 bg-white"
                          }`}
                      >
                        <Image
                          src={p.logoUrl}
                          alt={p.title}
                          width={88}
                          height={40}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <Link
                        href={p.internalUrl}
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-bold transition-colors ${oledDarkMode
                          ? "border-neutral-700/30 bg-[#000000] text-white hover:bg-orange-500"
                          : "border-neutral-300 bg-white text-neutral-900 hover:bg-orange-500 hover:text-white hover:border-orange-500"
                          }`}
                        title="Open full page directly"
                      >
                        <span>Full Page</span>
                        <ArrowUpRight className="h-3 w-3 text-orange-500" />
                      </Link>
                    </div>

                    {/* Card Body */}
                    <div className="flex flex-1 flex-col p-5">
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-orange-500">
                        {p.label}
                      </div>
                      <h3
                        style={{ color: oledDarkMode ? "#FFFFFF" : undefined }}
                        className={`mt-2 text-[17px] font-black leading-snug ${oledDarkMode ? "text-white" : "text-neutral-900"
                          }`}
                      >
                        {p.title}
                      </h3>
                      <p
                        className={`mt-2 text-xs leading-relaxed ${oledDarkMode ? "text-white" : "text-neutral-700"
                          }`}
                      >
                        {p.description}
                      </p>

                      {/* Feature Tags */}
                      <div className="my-4 flex flex-wrap gap-1.5">
                        {p.tags.map((t) => (
                          <span
                            key={t}
                            className={`rounded-md px-2 py-1 text-[10px] font-semibold ${oledDarkMode
                              ? "bg-neutral-900 text-white border border-neutral-800"
                              : "bg-neutral-100 text-neutral-800"
                              }`}
                          >
                            {t}
                          </span>
                        ))}
                      </div>

                      {/* Card Footer Actions: Explore Features & Preview Application */}
                      <div className="mt-auto grid grid-cols-2 gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setDetailProduct(p)}
                          className={`rounded-lg px-3 py-2.5 text-[11px] font-extrabold transition-colors cursor-pointer ${oledDarkMode
                            ? "bg-white text-black hover:bg-neutral-200"
                            : "bg-neutral-100 text-neutral-900 border border-neutral-300 hover:bg-neutral-200"
                            }`}
                        >
                          Explore features
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenPreview(p)}
                          className="inline-flex items-center justify-center gap-1 rounded-lg border border-orange-500 bg-orange-500/10 hover:bg-orange-500 text-orange-500 hover:text-white px-3 py-2.5 text-[11px] font-extrabold transition-all cursor-pointer"
                        >
                          <span>Preview ↗</span>
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ─── 07. SELECTED WORK — PORTFOLIO GRID (#portfolio) ─── */}
        <section id="portfolio" className="py-20 sm:py-24">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-6">
            <div className="mb-10">
              <div className="text-[11px] font-extrabold uppercase tracking-[1.5px] text-orange-500">
                SELECTED WORK
              </div>
              <h2
                style={{ color: oledDarkMode ? "#FFFFFF" : undefined }}
                className={`mt-2 text-3xl sm:text-5xl font-black tracking-[-0.04em] ${oledDarkMode ? "text-white" : "text-neutral-900"
                  }`}
              >
                Digital projects in action.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {portfolioProducts.map((p) => (
                <article
                  key={p.id}
                  className={`overflow-hidden rounded-2xl border transition-all hover:-translate-y-1 hover:shadow-xl ${oledDarkMode
                    ? "border-neutral-800 bg-[#0A0A0A]"
                    : "border-neutral-200 bg-white"
                    }`}
                >
                  <div
                    className={`p-6 sm:p-8 ${oledDarkMode
                      ? "bg-gradient-to-br from-[#121212] to-[#050505]"
                      : "bg-gradient-to-br from-neutral-200 to-neutral-100"
                      }`}
                  >
                    <IllustrativeArtWindow product={p} large dark={oledDarkMode} />
                  </div>

                  <div className="p-6 sm:p-7 space-y-3">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-orange-500">
                      {p.label}
                    </div>
                    <h3
                      style={{ color: oledDarkMode ? "#FFFFFF" : undefined }}
                      className={`text-2xl font-black ${oledDarkMode ? "text-white" : "text-neutral-900"
                        }`}
                    >
                      {p.title}
                    </h3>
                    <p
                      className={`text-sm leading-relaxed ${oledDarkMode ? "text-white" : "text-neutral-700"
                        }`}
                    >
                      {p.description}
                    </p>
                    <div className="pt-3 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleOpenPreview(p)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 px-4 py-2.5 text-xs font-extrabold text-white transition-colors cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Preview on Home Screen ↗</span>
                      </button>

                      <Link
                        href={p.internalUrl}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2.5 text-xs font-extrabold transition-colors ${oledDarkMode
                          ? "border-neutral-700 bg-[#000000] text-white hover:border-orange-500"
                          : "border-neutral-300 bg-neutral-100 text-neutral-900 hover:border-orange-500"
                          }`}
                      >
                        <span>Open Full Page ↗</span>
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ─── 08. WHO WE SERVE — INDUSTRIES GRID (#industries) ─── */}
        <section
          id="industries"
          className={`py-20 sm:py-24 transition-colors ${oledDarkMode ? "bg-[#050505]" : "bg-[#F5F5F5]"
            }`}
        >
          <div className="mx-auto max-w-[1200px] px-5 sm:px-6">
            <div className="mb-10">
              <div className="text-[11px] font-extrabold uppercase tracking-[1.5px] text-orange-500">
                WHO WE SERVE
              </div>
              <h2
                style={{ color: oledDarkMode ? "#FFFFFF" : undefined }}
                className={`mt-2 text-3xl sm:text-5xl font-black tracking-[-0.04em] ${oledDarkMode ? "text-white" : "text-neutral-900"
                  }`}
              >
                Solutions across industries.
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {INDUSTRIES.map((ind) => (
                <div
                  key={ind.num}
                  className={`rounded-2xl border p-7 ${oledDarkMode
                    ? "border-neutral-800 bg-[#0A0A0A]"
                    : "border-neutral-200 bg-white"
                    }`}
                >
                  <span className="text-xs font-extrabold text-orange-500">
                    {ind.num}
                  </span>
                  <h3
                    style={{ color: oledDarkMode ? "#FFFFFF" : undefined }}
                    className={`mt-3 text-xl font-black ${oledDarkMode ? "text-white" : "text-neutral-900"
                      }`}
                  >
                    {ind.title}
                  </h3>
                  <p
                    className={`mt-2 text-sm ${oledDarkMode ? "text-white" : "text-neutral-700"
                      }`}
                  >
                    {ind.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── 09. HOW IT WORKS — 3-STEP PROCESS (#how) ─── */}
        <section id="how" className="py-20 sm:py-24">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-[1.5px] text-orange-500">
                  A SIMPLE WAY TO GET STARTED
                </div>
                <h2
                  style={{ color: oledDarkMode ? "#FFFFFF" : undefined }}
                  className={`mt-2 text-3xl sm:text-5xl font-black tracking-[-0.04em] ${oledDarkMode ? "text-white" : "text-neutral-900"
                    }`}
                >
                  From idea to implementation.
                </h2>
              </div>
              <p
                className={`max-w-[500px] text-sm leading-relaxed ${oledDarkMode ? "text-white" : "text-neutral-700"
                  }`}
              >
                Start by exploring the product catalogue and previewing the live application on this screen. When you are ready, launch the full page or arrange a guided deployment.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  num: "01",
                  title: "Discovery & planning",
                  desc: "Browse applications by business need or search for a capability you want to improve.",
                },
                {
                  num: "02",
                  title: "Live On-Screen Preview",
                  desc: "Click 'Preview Application' to interact with the real web page right on the home screen before opening it full-screen.",
                },
                {
                  num: "03",
                  title: "Deployment & support",
                  desc: "Open the application on its own full page or contact us to configure a tailored deployment for your team.",
                },
              ].map((step) => (
                <div
                  key={step.num}
                  className={`rounded-2xl border p-7 ${oledDarkMode
                    ? "border-neutral-800 bg-[#0A0A0A]"
                    : "border-neutral-200 bg-white"
                    }`}
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500 text-xs font-black text-white">
                    {step.num}
                  </div>
                  <h3
                    style={{ color: oledDarkMode ? "#FFFFFF" : undefined }}
                    className={`mt-4 text-lg font-black ${oledDarkMode ? "text-white" : "text-neutral-900"
                      }`}
                  >
                    {step.title}
                  </h3>
                  <p
                    className={`mt-2 text-sm leading-relaxed ${oledDarkMode ? "text-white" : "text-neutral-700"
                      }`}
                  >
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── 10. ORANGE CTA BANNER (#about) ─── */}
        <section id="about" className="pb-20">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-6">
            <div
              className={`flex flex-col md:flex-row items-start md:items-center justify-between gap-6 rounded-3xl border p-8 sm:p-12 transition-colors ${oledDarkMode
                ? "border-neutral-800 bg-[#000000] text-white shadow-2xl"
                : "border-neutral-200 bg-neutral-100 text-neutral-900 shadow-lg"
                }`}
            >
              <div className="space-y-2 max-w-xl">
                <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[1.6px] text-orange-500">
                  <span className="h-2 w-2 rounded-full bg-orange-500" />
                  <span>LET&apos;S TALK ABOUT YOUR BUSINESS</span>
                </div>
                <h2
                  style={{ color: oledDarkMode ? "#FFFFFF" : "#111827" }}
                  className={`text-2xl sm:text-4xl font-black ${oledDarkMode ? "text-white" : "text-neutral-900"
                    }`}
                >
                  Looking for a better way to work?
                </h2>
                <p
                  className={`text-sm leading-relaxed ${oledDarkMode ? "text-white" : "text-neutral-700"
                    }`}
                >
                  Tell us what your business needs. Explore our live applications or discuss a software system tailored to your operations.
                </p>
              </div>

              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-xl bg-orange-500 hover:bg-orange-600 px-6 py-3.5 text-xs sm:text-sm font-extrabold text-white shadow-lg shadow-orange-500/20 transition-all shrink-0"
              >
                <span>Contact Ziontrics</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </section>

        {/* ─── 11. FREQUENTLY ASKED QUESTIONS (#faq) ─── */}
        <section id="faq" className="py-16 sm:py-20 border-t border-neutral-200/20">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-6">
            <div className="mb-8">
              <div className="text-[11px] font-extrabold uppercase tracking-[1.5px] text-orange-500">
                COMMON QUESTIONS
              </div>
              <h2
                style={{ color: oledDarkMode ? "#FFFFFF" : undefined }}
                className={`mt-2 text-3xl sm:text-5xl font-black tracking-[-0.04em] ${oledDarkMode ? "text-white" : "text-neutral-900"
                  }`}
              >
                Frequently asked questions.
              </h2>
            </div>

            <div className="max-w-[850px] divide-y divide-neutral-200 dark:divide-neutral-800">
              {FAQS.map((item) => (
                <details
                  key={item.q}
                  className="group py-5"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between text-base font-extrabold hover:text-orange-500">
                    <span>{item.q}</span>
                    <span className="ml-4 text-orange-500 transition-transform group-open:rotate-45 text-xl font-black">
                      +
                    </span>
                  </summary>
                  <p
                    className={`mt-3 text-sm leading-relaxed ${oledDarkMode ? "text-white" : "text-neutral-700"
                      }`}
                  >
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ─── 12. START A CONVERSATION — CONTACT & QUOTE FORM (#contact) ─── */}
        <section
          id="contact"
          className={`py-20 sm:py-24 transition-colors ${oledDarkMode ? "bg-[#050505]" : "bg-[#F5F5F5]"
            }`}
        >
          <div className="mx-auto max-w-[1200px] px-5 sm:px-6">
            <div className="mb-10">
              <div className="text-[11px] font-extrabold uppercase tracking-[1.5px] text-orange-500">
                START A CONVERSATION
              </div>
              <h2
                style={{ color: oledDarkMode ? "#FFFFFF" : undefined }}
                className={`mt-2 text-3xl sm:text-5xl font-black tracking-[-0.04em] ${oledDarkMode ? "text-white" : "text-neutral-900"
                  }`}
              >
                Tell us what you want to build.
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.5fr] gap-10">
              <div className="space-y-4">
                <h3
                  style={{ color: oledDarkMode ? "#FFFFFF" : undefined }}
                  className={`text-2xl font-black ${oledDarkMode ? "text-white" : "text-neutral-900"
                    }`}
                >
                  Let&apos;s discuss your next project.
                </h3>
                <p
                  className={`text-sm leading-relaxed ${oledDarkMode ? "text-white" : "text-neutral-700"
                    }`}
                >
                  Share your requirements for a new website, business application or guided demonstration.
                </p>
                <div className="flex flex-col gap-2 pt-1">
                  <a
                    href="mailto:zinosparkng@gmail.com"
                    className="inline-flex items-center gap-2 text-sm font-extrabold text-orange-500 hover:underline"
                  >
                    <Mail className="h-4 w-4" />
                    <span>zinosparkng@gmail.com ↗</span>
                  </a>
                  <a
                    href="tel:+2347034653678"
                    className={`inline-flex items-center gap-2 text-sm font-extrabold hover:text-orange-500 transition-colors ${oledDarkMode ? "text-white" : "text-neutral-900"
                      }`}
                  >
                    <span className="text-orange-500">☎</span>
                    <span>+234 703 465 3678</span>
                  </a>
                </div>
              </div>

              <form
                onSubmit={handleQuoteSubmit}
                className={`grid gap-4 rounded-2xl border p-6 sm:p-8 shadow-sm ${oledDarkMode
                  ? "border-neutral-800 bg-[#0A0A0A]"
                  : "border-neutral-200 bg-white"
                  }`}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="grid gap-1.5 text-xs font-extrabold">
                    <span>Name</span>
                    <input
                      type="text"
                      required
                      value={quoteName}
                      onChange={(e) => setQuoteName(e.target.value)}
                      className={`rounded-lg border p-3 text-xs focus:outline-none focus:border-orange-500 ${oledDarkMode
                        ? "border-neutral-800 bg-[#141414] text-white"
                        : "border-neutral-300 bg-[#F5F5F5] text-neutral-900"
                        }`}
                    />
                  </label>
                  <label className="grid gap-1.5 text-xs font-extrabold">
                    <span>Email</span>
                    <input
                      type="email"
                      required
                      value={quoteEmail}
                      onChange={(e) => setQuoteEmail(e.target.value)}
                      className={`rounded-lg border p-3 text-xs focus:outline-none focus:border-orange-500 ${oledDarkMode
                        ? "border-neutral-800 bg-[#141414] text-white"
                        : "border-neutral-300 bg-[#F5F5F5] text-neutral-900"
                        }`}
                    />
                  </label>
                </div>

                <label className="grid gap-1.5 text-xs font-extrabold">
                  <span>Service</span>
                  <select
                    value={quoteService}
                    onChange={(e) => setQuoteService(e.target.value)}
                    className={`rounded-lg border p-3 text-xs focus:outline-none focus:border-orange-500 ${oledDarkMode
                      ? "border-neutral-800 bg-[#141414] text-white"
                      : "border-neutral-300 bg-[#F5F5F5] text-neutral-900"
                      }`}
                  >
                    <option>General enquiry</option>
                    <option>Custom software development</option>
                    <option>Website development</option>
                    <option>E-commerce solutions</option>
                    <option>Cloud &amp; IT infrastructure</option>
                    <option>Business automation</option>
                    <option>Data analytics &amp; AI</option>
                    <option>Application demonstration</option>
                  </select>
                </label>

                <label className="grid gap-1.5 text-xs font-extrabold">
                  <span>Project requirements</span>
                  <textarea
                    rows={4}
                    required
                    value={quoteMessage}
                    onChange={(e) => setQuoteMessage(e.target.value)}
                    className={`rounded-lg border p-3 text-xs focus:outline-none focus:border-orange-500 ${oledDarkMode
                      ? "border-neutral-800 bg-[#141414] text-white"
                      : "border-neutral-300 bg-[#F5F5F5] text-neutral-900"
                      }`}
                  />
                </label>

                <button
                  type="submit"
                  className="rounded-lg bg-orange-500 hover:bg-orange-600 py-3.5 px-6 text-xs font-extrabold text-white shadow-md transition-colors cursor-pointer"
                >
                  {quoteSubmitted ? "Opening email client..." : "Prepare email enquiry ↗"}
                </button>
                <small
                  className={`text-[11px] ${oledDarkMode ? "text-white" : "text-neutral-600"
                    }`}
                >
                  Opens your email application with the enquiry filled in.
                </small>
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* ─── 13. FOOTER ─── */}
      <footer
        className={`border-t pt-12 pb-8 transition-colors ${oledDarkMode
          ? "bg-[#000000] text-white border-neutral-800"
          : "bg-neutral-100 text-neutral-900 border-neutral-200"
          }`}
      >
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr] gap-8">
            <div className="space-y-3">
              <a
                href="#home"
                className="inline-flex items-center focus:outline-none"
                aria-label="Ziontrics Home"
              >
                <ZiontricsLogo dark={oledDarkMode} />
              </a>
              <p
                className={`text-xs leading-relaxed max-w-sm ${oledDarkMode ? "text-white" : "text-neutral-700"
                  }`}
              >
                Practical business software for managing operations, improving visibility and supporting growth across retail, accounting, hospitality, and e-commerce.
              </p>
              <div
                className={`pt-1 space-y-1 text-xs font-semibold ${oledDarkMode ? "text-white" : "text-neutral-900"
                  }`}
              >
                <div>
                  <a href="mailto:zinosparkng@gmail.com" className="hover:text-orange-500">
                    Email: zinosparkng@gmail.com
                  </a>
                </div>
                <div>
                  <a href="tel:+2347034653678" className="hover:text-orange-500">
                    Phone: +234 703 465 3678
                  </a>
                </div>
              </div>
            </div>

            <div>
              <h4
                style={{ color: oledDarkMode ? "#FFFFFF" : "#111827" }}
                className={`text-xs font-extrabold uppercase tracking-wider mb-3 ${oledDarkMode ? "text-white" : "text-neutral-900"
                  }`}
              >
                Explore
              </h4>
              <div
                className={`grid gap-2 text-xs ${oledDarkMode ? "text-white" : "text-neutral-700"
                  }`}
              >
                <a href="#applications" className="hover:text-orange-500">
                  Applications
                </a>
                <a href="#showcase" className="hover:text-orange-500">
                  Interactive Showcase
                </a>
                <a href="#how" className="hover:text-orange-500">
                  How it works
                </a>
                <a href="#about" className="hover:text-orange-500">
                  About Ziontrics
                </a>
              </div>
            </div>

            <div>
              <h4
                style={{ color: oledDarkMode ? "#FFFFFF" : "#111827" }}
                className={`text-xs font-extrabold uppercase tracking-wider mb-3 ${oledDarkMode ? "text-white" : "text-neutral-900"
                  }`}
              >
                Direct Portals
              </h4>
              <div
                className={`grid gap-2 text-xs ${oledDarkMode ? "text-white" : "text-neutral-700"
                  }`}
              >
                <Link href="/admin" className="hover:text-orange-500">
                  Super Admin Dashboard
                </Link>
                <Link href="/staff/login" className="hover:text-orange-500">
                  Staff Operations Portal
                </Link>
                <Link href="/shop" className="hover:text-orange-500">
                  Device Galaxy Storefront
                </Link>
                <Link href="/apartments" className="hover:text-orange-500">
                  Zino Luxury Apartments
                </Link>
                <Link href="/visit" className="hover:text-orange-500">
                  Visitor Reception Kiosk
                </Link>
                <a
                  href="https://sales.estoworld.com/login"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-orange-500"
                >
                  Estoworld Sales Portal ↗
                </a>
                <a
                  href="https://sales.neadstonltd.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-orange-500"
                >
                  Neadston Ltd Sales Portal ↗
                </a>
              </div>
            </div>
          </div>

          <div
            className={`mt-10 pt-5 border-t flex flex-wrap items-center justify-between gap-4 text-[11px] ${oledDarkMode
              ? "border-neutral-800 text-white"
              : "border-neutral-200 text-neutral-700"
              }`}
          >
            <span>© {new Date().getFullYear()} Ziontrics. All rights reserved.</span>
            <span>Business technology, made practical.</span>
          </div>
        </div>
      </footer>

      {/* Floating Contact Pill (Matches saas.zinotrics.com .floating-contact) */}
      <a
        href="#contact"
        className={`fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full border px-4 py-3 text-xs font-extrabold shadow-2xl transition-colors ${oledDarkMode
          ? "border-orange-500/40 bg-[#000000] hover:bg-orange-500 text-white"
          : "border-orange-500 bg-white hover:bg-orange-500 text-neutral-900 hover:text-white"
          }`}
      >
        <span className="text-orange-500">✉</span>
        <span>Let&apos;s talk</span>
      </a>

      {/* ─── 14. APPLICATION OVERVIEW DIALOG ("Explore features") ─── */}
      {detailProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="detailTitle"
          onClick={() => setDetailProduct(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-[900px] max-h-[92vh] overflow-y-auto rounded-2xl border shadow-2xl ${oledDarkMode
              ? "border-neutral-800 bg-[#0A0A0A] text-white"
              : "border-neutral-200 bg-white text-neutral-900"
              }`}
          >
            <div
              className={`sticky top-0 z-10 flex items-center justify-between border-b px-6 py-4 ${oledDarkMode
                ? "border-neutral-800 bg-[#0A0A0A]"
                : "border-neutral-200 bg-white"
                }`}
            >
              <strong className="text-sm font-extrabold">Application overview</strong>
              <button
                type="button"
                onClick={() => setDetailProduct(null)}
                aria-label="Close"
                className="rounded-lg border border-neutral-300 dark:border-neutral-700 px-2.5 py-1 text-xs font-bold hover:border-orange-500 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[1.15fr_0.85fr] gap-7 p-6 sm:p-8">
              <div>
                <div className="text-[10px] font-extrabold uppercase tracking-[1.4px] text-orange-500">
                  {detailProduct.label}
                </div>
                <h2
                  id="detailTitle"
                  style={{ color: oledDarkMode ? "#FFFFFF" : undefined }}
                  className={`mt-2 text-2xl sm:text-3xl font-black ${oledDarkMode ? "text-white" : "text-neutral-900"
                    }`}
                >
                  {detailProduct.title}
                </h2>
                <p
                  className={`mt-3 text-sm leading-relaxed ${oledDarkMode ? "text-white" : "text-neutral-700"
                    }`}
                >
                  {detailProduct.description}
                </p>

                <div className="my-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {detailProduct.features.map((f) => (
                    <div key={f} className="flex items-center gap-2 text-xs font-semibold">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-500/15 text-orange-500 font-black">
                        ✓
                      </span>
                      <span>{f}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleOpenPreview(detailProduct)}
                    className="inline-flex items-center gap-2 rounded-lg bg-orange-500 hover:bg-orange-600 px-5 py-3 text-xs font-extrabold text-white shadow-md transition-colors cursor-pointer"
                  >
                    <Eye className="h-4 w-4" />
                    <span>Preview application ↗</span>
                  </button>

                  <Link
                    href={detailProduct.internalUrl}
                    className={`inline-flex items-center gap-2 rounded-lg border px-5 py-3 text-xs font-extrabold transition-colors ${oledDarkMode
                      ? "border-neutral-700 bg-[#000000] text-white hover:border-orange-500"
                      : "border-neutral-300 bg-neutral-100 text-neutral-900 hover:border-orange-500"
                      }`}
                  >
                    <span>Open Full Page ↗</span>
                  </Link>
                </div>
              </div>

              <aside
                className={`rounded-xl border p-5 space-y-3 ${oledDarkMode
                  ? "border-neutral-800 bg-[#000000]"
                  : "border-neutral-200 bg-[#F5F5F5]"
                  }`}
              >
                <h4
                  style={{ color: oledDarkMode ? "#FFFFFF" : undefined }}
                  className={`text-sm font-black ${oledDarkMode ? "text-white" : "text-neutral-900"
                    }`}
                >
                  Interested in this solution?
                </h4>
                <p
                  className={`text-xs leading-relaxed ${oledDarkMode ? "text-white" : "text-neutral-700"
                    }`}
                >
                  Preview this application right on the home screen or open it on its own full page to interact with the complete workflow.
                </p>
                <p className="text-xs">
                  <b>Application:</b> {detailProduct.title}
                </p>
                <button
                  type="button"
                  onClick={() => handleEnquireService(detailProduct.title)}
                  className={`inline-block rounded-lg border px-4 py-2.5 text-xs font-extrabold transition-colors cursor-pointer ${oledDarkMode
                    ? "bg-[#000000] border-neutral-800 hover:bg-orange-500 text-white"
                    : "bg-orange-500 border-orange-500 hover:bg-orange-600 text-white"
                    }`}
                >
                  Enquire about this solution
                </button>
              </aside>
            </div>
          </div>
        </div>
      )}

      {/* ─── 15. LIVE APPLICATION PREVIEW OVERLAY ON THE HOME SCREEN (#demoOverlay) ─── */}
      {previewProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="demoTitle"
          onClick={() => setPreviewProduct(null)}
          className={`fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm p-2 sm:p-5 ${oledDarkMode ? "bg-black/85" : "bg-neutral-900/40"
            }`}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`flex h-[94vh] w-full max-w-[1260px] flex-col overflow-hidden rounded-2xl border shadow-[0_30px_100px_rgba(0,0,0,0.25)] ${oledDarkMode
              ? "border-neutral-800 bg-[#000000] text-white"
              : "border-neutral-200 bg-white text-neutral-900"
              }`}
          >
            {/* Preview Window Toolbar */}
            <div
              className={`flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 ${oledDarkMode
                ? "border-neutral-800 bg-[#0A0A0A]"
                : "border-neutral-200 bg-neutral-100"
                }`}
            >
              {/* Left: Title & Application Switcher */}
              <div className="flex flex-wrap items-center gap-3 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${oledDarkMode ? "bg-neutral-700" : "bg-neutral-300"
                      }`}
                  />
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${oledDarkMode ? "bg-neutral-800" : "bg-neutral-200"
                      }`}
                  />
                </div>
                <div className="min-w-0">
                  <strong
                    id="demoTitle"
                    className={`block truncate text-xs sm:text-sm font-black ${oledDarkMode ? "text-white" : "text-neutral-900"
                      }`}
                  >
                    {previewProduct.title}
                  </strong>
                  <small
                    className={`block text-[10px] font-mono ${oledDarkMode ? "text-white" : "text-neutral-600"
                      }`}
                  >
                    Interactive Home Screen Preview · Route: {activePreviewUrl}
                  </small>
                </div>

                {/* Quick App Switcher inside Preview */}
                <select
                  aria-label="Switch previewed application"
                  value={previewProduct.id}
                  onChange={(e) => {
                    const next = SAAS_PRODUCTS.find((p) => p.id === e.target.value);
                    if (next) {
                      setPreviewProduct(next);
                      setPreviewSourceMode("internal");
                      setIframeKey((k) => k + 1);
                    }
                  }}
                  className={`h-8 rounded-lg border px-2.5 text-[11px] font-bold focus:outline-none focus:border-orange-500 ${oledDarkMode
                    ? "border-neutral-700 bg-[#141414] text-white"
                    : "border-neutral-300 bg-white text-neutral-900"
                    }`}
                >
                  {SAAS_PRODUCTS.map((p) => (
                    <option key={p.id} value={p.id}>
                      Switch: {p.shortTab} — {p.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Center: Viewport Switcher & Reload */}
              <div
                className={`hidden md:flex items-center gap-1 rounded-lg border p-1 ${oledDarkMode
                  ? "border-neutral-800 bg-[#000000]"
                  : "border-neutral-300 bg-white"
                  }`}
              >
                <button
                  type="button"
                  onClick={() => setPreviewViewport("desktop")}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[10px] font-bold cursor-pointer ${previewViewport === "desktop"
                    ? "bg-orange-500 text-white"
                    : oledDarkMode
                      ? "text-white hover:text-white"
                      : "text-neutral-700 hover:text-neutral-900"
                    }`}
                  title="Desktop view"
                >
                  <Monitor className="h-3 w-3" />
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewViewport("tablet")}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[10px] font-bold cursor-pointer ${previewViewport === "tablet"
                    ? "bg-orange-500 text-white"
                    : oledDarkMode
                      ? "text-white hover:text-white"
                      : "text-neutral-700 hover:text-neutral-900"
                    }`}
                  title="Tablet view"
                >
                  <Tablet className="h-3 w-3" />
                  <span>Tablet</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewViewport("mobile")}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[10px] font-bold cursor-pointer ${previewViewport === "mobile"
                    ? "bg-orange-500 text-white"
                    : oledDarkMode
                      ? "text-white hover:text-white"
                      : "text-neutral-700 hover:text-neutral-900"
                    }`}
                  title="Mobile view"
                >
                  <Smartphone className="h-3 w-3" />
                  <span>Mobile</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIframeKey((k) => k + 1)}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold hover:text-orange-500 cursor-pointer ${oledDarkMode ? "text-white" : "text-neutral-700"
                    }`}
                  title="Reload preview"
                >
                  <RotateCw className="h-3 w-3" />
                </button>
              </div>

              {/* Right: Open on its own Full Page / Open in New Tab / Close */}
              <div className="flex items-center gap-2">
                <Link
                  href={previewProduct.internalUrl}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-sm transition-colors"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>Open Full Page</span>
                </Link>

                <a
                  href={previewProduct.internalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${oledDarkMode
                    ? "border-neutral-700 bg-[#141414] hover:border-orange-500 text-white"
                    : "border-neutral-300 bg-white hover:border-orange-500 text-neutral-900"
                    }`}
                >
                  <span>New Tab ↗</span>
                </a>

                <button
                  type="button"
                  onClick={() => setPreviewProduct(null)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs font-bold cursor-pointer ${oledDarkMode
                    ? "border-neutral-700 bg-[#141414] hover:bg-neutral-800 text-white"
                    : "border-neutral-300 bg-white hover:bg-neutral-100 text-neutral-900"
                    }`}
                >
                  <span>Close ✕</span>
                </button>
              </div>
            </div>

            {/* Preview Helper Notice Bar */}
            <div
              className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2 text-[11px] ${oledDarkMode
                ? "border-neutral-800 bg-[#111111] text-white"
                : "border-neutral-200 bg-neutral-50 text-neutral-700"
                }`}
            >
              <span>
                You are previewing{" "}
                <strong className={oledDarkMode ? "text-white" : "text-neutral-900"}>
                  {previewProduct.title}
                </strong>{" "}
                live on the home screen. You can scroll and interact inside the window below, or click{" "}
                <strong className="text-orange-500">“Open Full Page”</strong> to launch it full-screen.
              </span>
              {previewProduct.externalUrl && (
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-[10px] ${oledDarkMode ? "text-white" : "text-neutral-600"
                      }`}
                  >
                    Source:
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewSourceMode("internal");
                      setIframeKey((k) => k + 1);
                    }}
                    className={`rounded px-2 py-0.5 text-[10px] font-bold cursor-pointer ${previewSourceMode === "internal"
                      ? "bg-orange-500 text-white"
                      : oledDarkMode
                        ? "bg-neutral-800 text-white"
                        : "bg-neutral-200 text-neutral-800"
                      }`}
                  >
                    Integrated App ({previewProduct.internalUrl})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewSourceMode("external");
                      setIframeKey((k) => k + 1);
                    }}
                    className={`rounded px-2 py-0.5 text-[10px] font-bold cursor-pointer ${previewSourceMode === "external"
                      ? "bg-orange-500 text-white"
                      : oledDarkMode
                        ? "bg-neutral-800 text-white"
                        : "bg-neutral-200 text-neutral-800"
                      }`}
                  >
                    External Domain
                  </button>
                </div>
              )}
            </div>

            {/* Embedded Live Web Page Iframe Stage */}
            <div
              className={`flex-1 flex items-center justify-center overflow-hidden p-0 sm:p-2 ${oledDarkMode ? "bg-[#080808]" : "bg-neutral-100"
                }`}
            >
              <div
                className={`h-full transition-all duration-300 overflow-hidden rounded-lg border border-neutral-800 bg-white shadow-2xl ${previewViewport === "mobile"
                  ? "w-[390px] max-w-full"
                  : previewViewport === "tablet"
                    ? "w-[768px] max-w-full"
                    : "w-full"
                  }`}
              >
                <iframe
                  key={`${previewProduct.id}-${previewSourceMode}-${iframeKey}`}
                  ref={iframeRef}
                  src={activePreviewUrl}
                  title={`${previewProduct.title} live preview`}
                  className="h-full w-full border-0 bg-white"
                  allow="fullscreen"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
