// Türkiye il / ilçe / mahalle veri setini üretir.
// Kaynak: https://github.com/nejdetkadir/il-ilce-semt-mahalleler (kamuya açık adres verisi)
import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";

const SOURCE =
  process.env.LOCATION_SOURCE ??
  "https://raw.githubusercontent.com/nejdetkadir/il-ilce-semt-mahalleler/master/data/data.json";

const SUFFIX = /\s+(Mah\.|Mahallesi|Mahalle|Mh\.|Köyü|Köy|Koyu|Meclisi)\s*$/i;
const clean = (raw) => raw.replace(SUFFIX, "").replace(/\s+/g, " ").trim();
const trSort = (a, b) => a.localeCompare(b, "tr");

async function loadSource() {
  try {
    return JSON.parse(await readFile("/tmp/loc/nejdet.json", "utf8"));
  } catch {
    const response = await fetch(SOURCE);
    if (!response.ok) throw new Error(`Kaynak indirilemedi: ${response.status}`);
    return response.json();
  }
}

function normalize(raw) {
  const provinces = [];
  for (const province of raw) {
    const plate = Number((province.alpha_2_code ?? "").replace("TR-", ""));
    const districts = [];
    for (const town of province.towns ?? []) {
      const set = new Set();
      for (const sub of town.districts ?? []) {
        for (const quarter of sub.quarters ?? []) {
          const name = clean(quarter.name ?? "");
          if (name) set.add(name);
        }
      }
      if (town.name) districts.push({ name: town.name.trim(), neighborhoods: [...set].sort(trSort) });
    }
    provinces.push({
      plate,
      name: province.name.trim(),
      districts: districts.sort((a, b) => trSort(a.name, b.name)),
    });
  }
  return provinces.sort((a, b) => a.plate - b.plate);
}

const provinces = normalize(await loadSource());

const root = process.cwd();
const publicDir = path.join(root, "public", "data", "konum");
const districtDir = path.join(publicDir, "ilceler");
await mkdir(districtDir, { recursive: true });

await writeFile(
  path.join(publicDir, "iller.json"),
  JSON.stringify(provinces.map(({ plate, name }) => ({ plate, name }))),
);

let districtCount = 0;
let neighborhoodCount = 0;
for (const province of provinces) {
  const file = `${String(province.plate).padStart(2, "0")}.json`;
  await writeFile(path.join(districtDir, file), JSON.stringify(province.districts));
  districtCount += province.districts.length;
  neighborhoodCount += province.districts.reduce((sum, d) => sum + d.neighborhoods.length, 0);
}

const provinceSource = `// Otomatik üretildi: scripts/build-locations.mjs · 81 il
export type Province = { plate: number; name: string };

export const PROVINCES: Province[] = ${JSON.stringify(
  provinces.map(({ plate, name }) => ({ plate, name })),
  null,
  0,
)};

export const PROVINCE_NAMES: string[] = PROVINCES.map((province) => province.name);

export const PROVINCE_PLATES: Record<string, number> = Object.fromEntries(
  PROVINCES.map((province) => [province.name, province.plate]),
);

export function provinceFileUrl(city: string): string | null {
  const plate = PROVINCE_PLATES[city];
  if (!plate) return null;
  return \`/data/konum/ilceler/\${String(plate).padStart(2, "0")}.json\`;
}

export function isProvince(value: string): boolean {
  return Boolean(PROVINCE_PLATES[value]);
}
`;

await writeFile(path.join(root, "src", "lib", "provinces.ts"), provinceSource);

const districtSource = `// Otomatik üretildi: scripts/build-locations.mjs · ${districtCount} ilçe
export const DISTRICTS_BY_PROVINCE: Record<string, string[]> = ${JSON.stringify(
  Object.fromEntries(provinces.map((province) => [province.name, province.districts.map((d) => d.name)])),
)};

export function districtsOf(city: string): string[] {
  return DISTRICTS_BY_PROVINCE[city] ?? [];
}

export function isDistrict(city: string, district: string): boolean {
  return districtsOf(city).includes(district);
}
`;

await writeFile(path.join(root, "src", "lib", "districts.ts"), districtSource);

console.log(
  `Üretildi: ${provinces.length} il, ${districtCount} ilçe, ${neighborhoodCount} mahalle`,
);
