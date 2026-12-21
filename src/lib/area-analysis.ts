import { BUSINESSES, type Business } from "@/lib/businesses";

export const SEARCH_RADIUS_METRES = 3000;

export type Shop = {
  id: string;
  lat: number;
  lon: number;
  name: string;
  tags: Record<string, string>;
};

export type AreaData = {
  placeName: string;
  lat: number;
  lon: number;
  shops: Shop[];
};

function overpassQuery(lat: number, lon: number): string {
  const byKey = new Map<string, Set<string>>();
  for (const business of BUSINESSES) {
    for (const tag of business.tags) {
      const values = byKey.get(tag.key) ?? new Set<string>();
      values.add(tag.value);
      byKey.set(tag.key, values);
    }
  }
  const clauses = [...byKey.entries()]
    .map(
      ([key, values]) =>
        `nwr["${key}"~"^(${[...values].join("|")})$"](around:${SEARCH_RADIUS_METRES},${lat},${lon});`,
    )
    .join("");
  return `[out:json][timeout:25];(${clauses});out center 2000;`;
}

type OverpassElement = {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

/**
 * Finds the place on OpenStreetMap and lists existing shops of every business
 * type within 3 km of its centre. Runs in the browser.
 */
export async function analyseArea(city: string): Promise<AreaData> {
  const geo = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=in&q=${encodeURIComponent(city)}`,
  );
  if (!geo.ok) throw new Error("The map service could not look up that place. Try again in a minute.");
  const places = (await geo.json()) as Array<{ lat: string; lon: string; display_name: string }>;
  const place = places[0];
  if (!place) throw new Error(`We couldn't find "${city}" in India. Check the spelling and try again.`);
  const lat = Number(place.lat);
  const lon = Number(place.lon);

  const response = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    body: new URLSearchParams({ data: overpassQuery(lat, lon) }),
  });
  if (!response.ok) {
    throw new Error("The map service is busy and could not list nearby shops. Try again in a minute.");
  }
  const body = (await response.json()) as { elements?: OverpassElement[] };

  const shops: Shop[] = [];
  for (const element of body.elements ?? []) {
    const shopLat = element.lat ?? element.center?.lat;
    const shopLon = element.lon ?? element.center?.lon;
    if (shopLat === undefined || shopLon === undefined) continue;
    const tags = element.tags ?? {};
    shops.push({
      id: `${element.type}/${element.id}`,
      lat: shopLat,
      lon: shopLon,
      name: tags["name"] ?? "Unnamed",
      tags,
    });
  }

  return { placeName: place.display_name, lat, lon, shops };
}

export function competitorsFor(business: Business, shops: Shop[]): Shop[] {
  return shops.filter((shop) => business.tags.some((tag) => shop.tags[tag.key] === tag.value));
}
