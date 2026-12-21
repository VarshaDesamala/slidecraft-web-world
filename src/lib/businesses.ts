export type Sector = "manufacturing" | "service";

export type Business = {
  id: string;
  name: string;
  sector: Sector;
  /** OpenStreetMap tags that mark an existing business of this kind. */
  tags: ReadonlyArray<{ key: "shop" | "amenity" | "craft"; value: string }>;
  /** Rough start-up cost range in rupees; a planning guide, not a quote. */
  minCost: number;
  maxCost: number;
};

export const BUSINESSES: ReadonlyArray<Business> = [
  {
    id: "bakery",
    name: "Bakery",
    sector: "manufacturing",
    tags: [{ key: "shop", value: "bakery" }],
    minCost: 300000,
    maxCost: 1500000,
  },
  {
    id: "cafe",
    name: "Tea stall or café",
    sector: "service",
    tags: [{ key: "amenity", value: "cafe" }],
    minCost: 200000,
    maxCost: 1200000,
  },
  {
    id: "restaurant",
    name: "Restaurant or tiffin centre",
    sector: "service",
    tags: [
      { key: "amenity", value: "restaurant" },
      { key: "amenity", value: "fast_food" },
    ],
    minCost: 500000,
    maxCost: 2500000,
  },
  {
    id: "grocery",
    name: "Grocery (kirana) store",
    sector: "service",
    tags: [
      { key: "shop", value: "convenience" },
      { key: "shop", value: "supermarket" },
      { key: "shop", value: "general" },
    ],
    minCost: 200000,
    maxCost: 1000000,
  },
  {
    id: "clothing",
    name: "Clothing boutique",
    sector: "service",
    tags: [
      { key: "shop", value: "clothes" },
      { key: "shop", value: "boutique" },
    ],
    minCost: 300000,
    maxCost: 1500000,
  },
  {
    id: "salon",
    name: "Beauty salon",
    sector: "service",
    tags: [
      { key: "shop", value: "beauty" },
      { key: "shop", value: "hairdresser" },
    ],
    minCost: 200000,
    maxCost: 1000000,
  },
  {
    id: "tailoring",
    name: "Tailoring unit",
    sector: "service",
    tags: [
      { key: "shop", value: "tailor" },
      { key: "craft", value: "tailor" },
    ],
    minCost: 50000,
    maxCost: 300000,
  },
  {
    id: "mobile",
    name: "Mobile sales and repair",
    sector: "service",
    tags: [{ key: "shop", value: "mobile_phone" }],
    minCost: 100000,
    maxCost: 800000,
  },
  {
    id: "pharmacy",
    name: "Medical shop",
    sector: "service",
    tags: [
      { key: "amenity", value: "pharmacy" },
      { key: "shop", value: "chemist" },
    ],
    minCost: 400000,
    maxCost: 1500000,
  },
  {
    id: "stationery",
    name: "Stationery and xerox shop",
    sector: "service",
    tags: [
      { key: "shop", value: "stationery" },
      { key: "shop", value: "copyshop" },
      { key: "shop", value: "books" },
    ],
    minCost: 150000,
    maxCost: 800000,
  },
  {
    id: "sweets",
    name: "Sweets and dairy shop",
    sector: "manufacturing",
    tags: [
      { key: "shop", value: "confectionery" },
      { key: "shop", value: "dairy" },
      { key: "shop", value: "pastry" },
    ],
    minCost: 300000,
    maxCost: 1500000,
  },
  {
    id: "laundry",
    name: "Laundry and dry cleaning",
    sector: "service",
    tags: [
      { key: "shop", value: "laundry" },
      { key: "shop", value: "dry_cleaning" },
    ],
    minCost: 200000,
    maxCost: 1000000,
  },
];

export function findBusiness(id: string): Business {
  const first = BUSINESSES[0];
  if (!first) throw new Error("No businesses configured");
  return BUSINESSES.find((b) => b.id === id) ?? first;
}
