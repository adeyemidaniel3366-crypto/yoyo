export interface StoreProduct {
  id: string;
  sku: string;
  slug: string;
  name: string;
  brand?: string;
  category: string;
  priceKobo: number;
  originalPriceKobo?: number;
  image: string;
  images?: string[];
  badge?: "NEW" | "SALE" | "HOT" | "BESTSELLER" | "OUT_OF_STOCK";
  inStock: boolean;
  stockCount: number;
  reviewsCount: number;
  rating: number;
  description: string;
  specs?: Record<string, string>;
  features?: string[];
  tag?: string;
}

export const GALAXY_CATEGORIES = [
  "SSDs & Storage",
  "Laptops & Computing",
  "Portable Storage",
  "Audio & Home Theater",
  "Audio & Headphones",
  "Audio & Speakers",
  "Enterprise Storage",
  "Accessories & Power",
  "Monitors & Workspace",
  "Accessories & Peripherals",
] as const;

export type GalaxyCategory = (typeof GALAXY_CATEGORIES)[number];

export const CATALOG_PRODUCTS: StoreProduct[] = [];

export const GALAXY_STORAGE_KEYS = {
  CATEGORIES: "zino_galaxy_categories_prod_v1",
  BRANDS: "zino_galaxy_brands_prod_v1",
  COUPONS: "zino_galaxy_coupons_prod_v1",
  BLOG: "zino_galaxy_blog_prod_v1",
  REVIEWS: "zino_galaxy_reviews_prod_v1",
  ORDERS: "zino_galaxy_orders_status_prod_v1",
} as const;

export interface GalaxyCouponRecord {
  id: string;
  code: string;
  discountPct: number;
  discount: string;
  minSpendKobo: number;
  minSpend: string;
  usedCount: number;
  maxUses: number;
  expiry: string;
  active: boolean;
}

/** Returns the union of default Galaxy categories and any custom categories added in Admin. */
export function getGalaxyCategories(): string[] {
  const base: string[] = [...GALAXY_CATEGORIES];
  if (typeof window === "undefined") return base;
  try {
    const raw = window.localStorage.getItem(GALAXY_STORAGE_KEYS.CATEGORIES);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const seen = new Set(base.map((c) => c.toLowerCase()));
      for (const item of parsed) {
        const name = typeof item === "string" ? item : item?.name;
        if (typeof name === "string" && name.trim() && !seen.has(name.trim().toLowerCase())) {
          seen.add(name.trim().toLowerCase());
          base.push(name.trim());
        }
      }
    }
  } catch {}
  return base;
}

/** Reads active promotional coupons created in Admin > Galaxy > Coupons. */
export function getGalaxyCoupons(): GalaxyCouponRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(GALAXY_STORAGE_KEYS.COUPONS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
