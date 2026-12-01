export type BrandAsset = {
  name: string;
  slug: string;
  logo: string;
};

const BRAND_LOGO_MAP: Record<string, string> = {
  landrover: "/brands/land-rover.png",
  rangerover: "/brands/land-rover.png",
  chevrolet: "/brands/chevrolet.png",
  kia: "/brands/kia.png",
  hyundai: "/brands/hyundai.png",
  toyota: "/brands/toyota.png",
  nissan: "/brands/nissan.png",
  mazda: "/brands/mazda.png",
  suzuki: "/brands/suzuki.png",
  chery: "/brands/chery.png",
  ford: "/brands/ford.png",
  honda: "/brands/honda.png",
  volkswagen: "/brands/volkswagen.png",
  vw: "/brands/volkswagen.png",
  mitsubishi: "/brands/mitsubishi.png",
  renault: "/brands/renault.png",
  bmw: "/brands/bmw.png",
  mercedesbenz: "/brands/mercedes-benz.png",
  mercedes: "/brands/mercedes-benz.png",
};

export function normalizeBrandKey(brand: string): string {
  return brand
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

export function getBrandLogo(brand: string): string | null {
  const key = normalizeBrandKey(brand);
  if (!key) return null;
  if (BRAND_LOGO_MAP[key]) return BRAND_LOGO_MAP[key]!;
  for (const [slug, url] of Object.entries(BRAND_LOGO_MAP)) {
    if (key.includes(slug) || slug.includes(key)) return url;
  }
  return null;
}
