export interface EvModelSpec {
  model: string;
  batteryCapacityKwh: number;
  note?: string;
}

export interface EvBrandCatalog {
  brand: string;
  models: EvModelSpec[];
}

export interface EvCatalogDocument {
  version: number;
  updatedAt?: string;
  brands: EvBrandCatalog[];
}

export interface EvCatalogSyncResult {
  brands: EvBrandCatalog[];
  updated: boolean;
  source: 'github' | 'cache' | 'embedded';
  updatedAt?: string;
}

export const EMBEDDED_CATALOG_VERSION = 2;
const CATALOG_CACHE_KEY = 'voltlog_ev_catalog_cache_v1';
const REMOTE_FETCH_TIMEOUT_MS = 5000;

export const REMOTE_EV_CATALOG_URL =
  import.meta.env.VITE_EV_CATALOG_URL ||
  'https://raw.githubusercontent.com/ricardofjayme/voltlog/main/public/ev-catalog.json';

export const EV_CATALOG: EvBrandCatalog[] = [
  {
    brand: 'Audi',
    models: [
      { model: 'Q4 e-tron', batteryCapacityKwh: 77.0, note: '77 kWh útil' },
      { model: 'Q6 e-tron', batteryCapacityKwh: 94.9, note: '94,9 kWh útil' },
      { model: 'Q8 e-tron', batteryCapacityKwh: 106.0, note: '106 kWh útil' },
      { model: 'e-tron GT (2021–2024)', batteryCapacityKwh: 83.7, note: '83,7 kWh útil' },
      { model: 'e-tron GT (2025+)', batteryCapacityKwh: 97.0, note: '97 kWh útil' },
    ],
  },
  {
    brand: 'BMW',
    models: [
      { model: 'iX1 eDrive20 / xDrive30', batteryCapacityKwh: 64.7, note: '64,7 kWh útil' },
      { model: 'iX2 xDrive30', batteryCapacityKwh: 64.8, note: '64,8 kWh útil' },
      { model: 'iX3 M Sport', batteryCapacityKwh: 74.0, note: '74 kWh útil' },
      { model: 'i4 eDrive35', batteryCapacityKwh: 67.0, note: '67 kWh útil' },
      { model: 'i4 eDrive40 / M50', batteryCapacityKwh: 80.7, note: '80,7 kWh útil' },
      { model: 'i5 M60', batteryCapacityKwh: 81.2, note: '81,2 kWh útil' },
      { model: 'i7 xDrive60', batteryCapacityKwh: 101.7, note: '101,7 kWh útil' },
      { model: 'iX xDrive40', batteryCapacityKwh: 71.0, note: '71 kWh útil' },
      { model: 'iX xDrive50 / M60', batteryCapacityKwh: 105.2, note: '105,2 kWh útil' },
    ],
  },
  {
    brand: 'BYD',
    models: [
      { model: 'Dolphin Mini', batteryCapacityKwh: 38.0, note: '38 kWh Blade' },
      { model: 'Dolphin GS', batteryCapacityKwh: 44.9, note: '44,9 kWh Blade' },
      { model: 'Dolphin Plus', batteryCapacityKwh: 60.5, note: '60,5 kWh Blade' },
      { model: 'Yuan Pro', batteryCapacityKwh: 45.1, note: '45,1 kWh Blade' },
      { model: 'Yuan Plus', batteryCapacityKwh: 60.5, note: '60,5 kWh Blade' },
      { model: 'Seal', batteryCapacityKwh: 82.5, note: '82,5 kWh Blade' },
      { model: 'Sealion 7', batteryCapacityKwh: 82.5, note: '82,5 kWh Blade' },
      { model: 'Han EV', batteryCapacityKwh: 85.4, note: '85,4 kWh Blade' },
      { model: 'Tan EV', batteryCapacityKwh: 108.8, note: '108,8 kWh Blade' },
    ],
  },
  {
    brand: 'Caoa Chery',
    models: [
      { model: 'iCar', batteryCapacityKwh: 30.8, note: '30,8 kWh' },
      { model: 'Arrizo 5e', batteryCapacityKwh: 53.5, note: '53,5 kWh' },
    ],
  },
  {
    brand: 'Chevrolet',
    models: [
      { model: 'Spark EUV', batteryCapacityKwh: 42.0, note: '42 kWh LFP' },
      { model: 'Bolt EV', batteryCapacityKwh: 66.0, note: '66 kWh' },
      { model: 'Bolt EUV', batteryCapacityKwh: 65.0, note: '65 kWh' },
      { model: 'Equinox EV', batteryCapacityKwh: 85.0, note: '85 kWh' },
      { model: 'Blazer EV RS', batteryCapacityKwh: 102.0, note: '102 kWh' },
    ],
  },
  {
    brand: 'Citroën',
    models: [
      { model: 'ë-C3', batteryCapacityKwh: 29.2, note: '29,2 kWh' },
      { model: 'ë-Jumpy', batteryCapacityKwh: 75.0, note: '75 kWh' },
    ],
  },
  {
    brand: 'Fiat',
    models: [
      { model: '500e', batteryCapacityKwh: 42.0, note: '42 kWh' },
      { model: 'e-Scudo', batteryCapacityKwh: 75.0, note: '75 kWh' },
    ],
  },
  {
    brand: 'Ford',
    models: [
      { model: 'Mustang Mach-E GT Performance', batteryCapacityKwh: 91.0, note: '91 kWh útil' },
      { model: 'E-Transit', batteryCapacityKwh: 68.0, note: '68 kWh' },
    ],
  },
  {
    brand: 'GAC',
    models: [
      { model: 'Aion ES', batteryCapacityKwh: 55.2, note: '55,2 kWh' },
      { model: 'Aion Y Plus', batteryCapacityKwh: 63.2, note: '63,2 kWh' },
      { model: 'Aion V', batteryCapacityKwh: 75.3, note: '75,3 kWh' },
      { model: 'Hyptec HT', batteryCapacityKwh: 72.7, note: '72,7 kWh' },
    ],
  },
  {
    brand: 'Geely',
    models: [
      { model: 'EX2 Pro / Max', batteryCapacityKwh: 39.4, note: '39,4 kWh LFP' },
      { model: 'EX5 Pro / Max', batteryCapacityKwh: 60.2, note: '60,2 kWh Short Blade' },
      { model: 'Geometry E', batteryCapacityKwh: 39.4, note: '39,4 kWh' },
      { model: 'Geometry C', batteryCapacityKwh: 70.0, note: '70 kWh' },
    ],
  },
  {
    brand: 'GWM',
    models: [
      { model: 'Ora 03 Skin', batteryCapacityKwh: 48.0, note: '48 kWh' },
      { model: 'Ora 03 GT', batteryCapacityKwh: 63.0, note: '63 kWh' },
    ],
  },
  {
    brand: 'Hyundai',
    models: [
      { model: 'Kona Electric (Standard)', batteryCapacityKwh: 48.6, note: '48,6 kWh' },
      { model: 'Kona Electric', batteryCapacityKwh: 64.0, note: '64 kWh' },
      { model: 'Ioniq 5 (2025+)', batteryCapacityKwh: 84.0, note: '84 kWh' },
      { model: 'Ioniq 5 (77,4 kWh)', batteryCapacityKwh: 77.4, note: '77,4 kWh' },
      { model: 'Ioniq 6', batteryCapacityKwh: 77.4, note: '77,4 kWh' },
    ],
  },
  {
    brand: 'JAC',
    models: [
      { model: 'E-JS1', batteryCapacityKwh: 30.2, note: '30,2 kWh' },
      { model: 'E-J7', batteryCapacityKwh: 50.1, note: '50,1 kWh' },
      { model: 'E-JS4', batteryCapacityKwh: 55.0, note: '55 kWh' },
      { model: 'E-JV 5.5', batteryCapacityKwh: 50.2, note: '50,2 kWh' },
    ],
  },
  {
    brand: 'Jaecoo',
    models: [
      { model: 'J6 EV RWD', batteryCapacityKwh: 65.7, note: '65,7 kWh' },
      { model: 'J6 EV AWD', batteryCapacityKwh: 69.8, note: '69,8 kWh' },
    ],
  },
  {
    brand: 'Kia',
    models: [
      { model: 'Niro EV', batteryCapacityKwh: 64.8, note: '64,8 kWh' },
      { model: 'EV5 Standard', batteryCapacityKwh: 64.2, note: '64,2 kWh' },
      { model: 'EV5 Land / Long Range', batteryCapacityKwh: 88.1, note: '88,1 kWh' },
      { model: 'EV6', batteryCapacityKwh: 77.4, note: '77,4 kWh' },
      { model: 'EV9', batteryCapacityKwh: 99.8, note: '99,8 kWh' },
    ],
  },
  {
    brand: 'Leapmotor',
    models: [
      { model: 'T03', batteryCapacityKwh: 37.3, note: '37,3 kWh' },
      { model: 'B10', batteryCapacityKwh: 56.2, note: '56,2 kWh' },
      { model: 'C10 EV', batteryCapacityKwh: 69.9, note: '69,9 kWh' },
    ],
  },
  {
    brand: 'Mercedes-Benz',
    models: [
      { model: 'EQA 250', batteryCapacityKwh: 66.5, note: '66,5 kWh útil' },
      { model: 'EQB 250+', batteryCapacityKwh: 70.5, note: '70,5 kWh útil' },
      { model: 'EQB 350', batteryCapacityKwh: 66.5, note: '66,5 kWh útil' },
      { model: 'EQE 300 / 350', batteryCapacityKwh: 90.6, note: '90,6 kWh útil' },
      { model: 'EQE SUV 350+', batteryCapacityKwh: 90.6, note: '90,6 kWh útil' },
      { model: 'EQS 450+ / 53 AMG', batteryCapacityKwh: 108.4, note: '108,4 kWh útil' },
      { model: 'G 580 EQ', batteryCapacityKwh: 116.0, note: '116 kWh útil' },
    ],
  },
  {
    brand: 'MG',
    models: [
      { model: 'MG4 Comfort', batteryCapacityKwh: 51.0, note: '51 kWh' },
      { model: 'MG4 Luxury / XPower', batteryCapacityKwh: 64.0, note: '64 kWh' },
      { model: 'MG S5 EV', batteryCapacityKwh: 62.2, note: '62,2 kWh' },
      { model: 'Cyberster', batteryCapacityKwh: 77.0, note: '77 kWh' },
    ],
  },
  {
    brand: 'Mini',
    models: [
      { model: 'Cooper SE (2020–2023)', batteryCapacityKwh: 32.6, note: '32,6 kWh' },
      { model: 'Cooper E (2024+)', batteryCapacityKwh: 40.7, note: '40,7 kWh' },
      { model: 'Cooper SE (2024+)', batteryCapacityKwh: 54.2, note: '54,2 kWh' },
      { model: 'Aceman E', batteryCapacityKwh: 42.5, note: '42,5 kWh' },
      { model: 'Aceman SE', batteryCapacityKwh: 54.2, note: '54,2 kWh' },
      { model: 'Countryman SE ALL4', batteryCapacityKwh: 64.6, note: '64,6 kWh' },
    ],
  },
  {
    brand: 'Neta',
    models: [
      { model: 'Neta Aya', batteryCapacityKwh: 40.7, note: '40,7 kWh' },
      { model: 'Neta X', batteryCapacityKwh: 64.1, note: '64,1 kWh' },
      { model: 'Neta GT', batteryCapacityKwh: 74.5, note: '74,5 kWh' },
    ],
  },
  {
    brand: 'Nissan',
    models: [
      { model: 'Leaf', batteryCapacityKwh: 40.0, note: '40 kWh' },
      { model: 'Leaf e+', batteryCapacityKwh: 62.0, note: '62 kWh' },
    ],
  },
  {
    brand: 'Omoda',
    models: [
      { model: 'Omoda E5', batteryCapacityKwh: 61.1, note: '61,1 kWh' },
    ],
  },
  {
    brand: 'Peugeot',
    models: [
      { model: 'e-208 GT', batteryCapacityKwh: 50.0, note: '50 kWh' },
      { model: 'e-2008 (50 kWh)', batteryCapacityKwh: 50.0, note: '50 kWh' },
      { model: 'e-2008 (54 kWh)', batteryCapacityKwh: 54.0, note: '54 kWh' },
      { model: 'e-Expert', batteryCapacityKwh: 75.0, note: '75 kWh' },
    ],
  },
  {
    brand: 'Porsche',
    models: [
      { model: 'Taycan (Standard)', batteryCapacityKwh: 79.2, note: '79,2 kWh útil' },
      { model: 'Taycan Performance Plus', batteryCapacityKwh: 97.0, note: '97 kWh útil' },
      { model: 'Macan Electric', batteryCapacityKwh: 95.0, note: '95 kWh útil' },
    ],
  },
  {
    brand: 'Renault',
    models: [
      { model: 'Kwid E-Tech', batteryCapacityKwh: 26.8, note: '26,8 kWh' },
      { model: 'Kangoo E-Tech', batteryCapacityKwh: 45.0, note: '45 kWh' },
      { model: 'Zoe E-Tech', batteryCapacityKwh: 52.0, note: '52 kWh' },
      { model: 'Megane E-Tech', batteryCapacityKwh: 60.0, note: '60 kWh útil' },
    ],
  },
  {
    brand: 'Riddara',
    models: [
      { model: 'RD6 Standard', batteryCapacityKwh: 63.0, note: '63 kWh' },
      { model: 'RD6 Long Range', batteryCapacityKwh: 73.0, note: '73 kWh' },
      { model: 'RD6 Ultra', batteryCapacityKwh: 86.0, note: '86 kWh' },
    ],
  },
  {
    brand: 'Seres',
    models: [
      { model: 'Seres 3', batteryCapacityKwh: 53.6, note: '53,6 kWh' },
      { model: 'Seres 5', batteryCapacityKwh: 80.0, note: '80 kWh' },
    ],
  },
  {
    brand: 'Smart',
    models: [
      { model: 'Smart #1', batteryCapacityKwh: 66.0, note: '66 kWh' },
      { model: 'Smart #3', batteryCapacityKwh: 66.0, note: '66 kWh' },
    ],
  },
  {
    brand: 'Tesla',
    models: [
      { model: 'Model 3 RWD (Standard)', batteryCapacityKwh: 60.0, note: '60 kWh LFP' },
      { model: 'Model 3 Long Range', batteryCapacityKwh: 75.0, note: '75 kWh útil' },
      { model: 'Model Y RWD', batteryCapacityKwh: 60.0, note: '60 kWh LFP' },
      { model: 'Model Y Long Range', batteryCapacityKwh: 75.0, note: '75 kWh útil' },
      { model: 'Model S / Model X', batteryCapacityKwh: 100.0, note: '100 kWh' },
    ],
  },
  {
    brand: 'Volkswagen',
    models: [
      { model: 'ID.4 Pro', batteryCapacityKwh: 77.0, note: '77 kWh útil' },
      { model: 'ID.Buzz', batteryCapacityKwh: 77.0, note: '77 kWh útil' },
    ],
  },
  {
    brand: 'Volvo',
    models: [
      { model: 'EX30 Core / Plus (Standard)', batteryCapacityKwh: 51.0, note: '51 kWh LFP' },
      { model: 'EX30 Extended Range / Ultra', batteryCapacityKwh: 69.0, note: '69 kWh NMC' },
      { model: 'EX40 / XC40 Recharge (Single Motor)', batteryCapacityKwh: 69.0, note: '69 kWh' },
      { model: 'EX40 / XC40 Recharge (Twin Motor)', batteryCapacityKwh: 78.0, note: '78 kWh útil' },
      { model: 'EC40 / C40 Recharge', batteryCapacityKwh: 78.0, note: '78 kWh útil' },
      { model: 'EX90', batteryCapacityKwh: 111.0, note: '111 kWh' },
    ],
  },
  {
    brand: 'Zeekr',
    models: [
      { model: 'Zeekr X', batteryCapacityKwh: 66.0, note: '66 kWh' },
      { model: 'Zeekr 001', batteryCapacityKwh: 100.0, note: '100 kWh' },
      { model: 'Zeekr 7X', batteryCapacityKwh: 100.0, note: '100 kWh' },
    ],
  },
];

interface CachedCatalogRecord {
  version: number;
  updatedAt?: string;
  fetchedAt?: string;
  brands: EvBrandCatalog[];
}

function sanitizeBrandsList(rawBrands: unknown): EvBrandCatalog[] | null {
  if (!Array.isArray(rawBrands)) return null;

  const normalized: EvBrandCatalog[] = [];
  for (const item of rawBrands) {
    if (!item || typeof item !== 'object') continue;
    const record = item as { brand?: unknown; models?: unknown };
    const brandName = typeof record.brand === 'string' ? record.brand.trim() : '';
    if (!brandName || !Array.isArray(record.models)) continue;

    const models: EvModelSpec[] = [];
    for (const m of record.models) {
      if (!m || typeof m !== 'object') continue;
      const modelRec = m as {
        model?: unknown;
        batteryCapacityKwh?: unknown;
        note?: unknown;
      };
      const modelName =
        typeof modelRec.model === 'string' ? modelRec.model.trim() : '';
      const capacity = Number(modelRec.batteryCapacityKwh);
      if (
        !modelName ||
        !Number.isFinite(capacity) ||
        capacity <= 0 ||
        capacity > 500
      ) {
        continue;
      }
      const note =
        typeof modelRec.note === 'string' && modelRec.note.trim()
          ? modelRec.note.trim()
          : undefined;
      models.push({
        model: modelName,
        batteryCapacityKwh: capacity,
        ...(note ? { note } : {}),
      });
    }

    if (models.length > 0) {
      normalized.push({ brand: brandName, models });
    }
  }

  return normalized.length > 0 ? normalized : null;
}

function parseRemoteCatalogPayload(payload: unknown): EvCatalogDocument | null {
  if (Array.isArray(payload)) {
    const brands = sanitizeBrandsList(payload);
    return brands ? { version: EMBEDDED_CATALOG_VERSION, brands } : null;
  }

  if (!payload || typeof payload !== 'object') return null;
  const doc = payload as {
    version?: unknown;
    updatedAt?: unknown;
    brands?: unknown;
  };
  const brands = sanitizeBrandsList(doc.brands);
  if (!brands) return null;

  const parsedVersion = Number(doc.version);
  return {
    version:
      Number.isFinite(parsedVersion) && parsedVersion > 0
        ? parsedVersion
        : EMBEDDED_CATALOG_VERSION,
    updatedAt:
      typeof doc.updatedAt === 'string' && doc.updatedAt.trim()
        ? doc.updatedAt.trim()
        : undefined,
    brands,
  };
}

function readCatalogCache(): CachedCatalogRecord | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(CATALOG_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedCatalogRecord>;
    const brands = sanitizeBrandsList(parsed.brands);
    if (!brands) return null;
    const version = Number(parsed.version);
    if (!Number.isFinite(version) || version < EMBEDDED_CATALOG_VERSION) {
      return null;
    }
    return {
      version,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : undefined,
      fetchedAt: typeof parsed.fetchedAt === 'string' ? parsed.fetchedAt : undefined,
      brands,
    };
  } catch {
    return null;
  }
}

function writeCatalogCache(doc: EvCatalogDocument): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const record: CachedCatalogRecord = {
      version: doc.version,
      updatedAt: doc.updatedAt,
      fetchedAt: new Date().toISOString(),
      brands: doc.brands,
    };
    localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage write errors
  }
}

export function getCachedEvCatalog(): EvBrandCatalog[] {
  const cached = readCatalogCache();
  return cached ? cached.brands : EV_CATALOG;
}

let sessionSyncedFromGithub = false;
let inFlightSync: Promise<EvCatalogSyncResult> | null = null;

export function hasSyncedRemoteCatalogInSession(): boolean {
  return sessionSyncedFromGithub;
}

export async function syncRemoteEvCatalog(
  force = false
): Promise<EvCatalogSyncResult> {
  const cached = readCatalogCache();
  const fallbackBrands = cached ? cached.brands : EV_CATALOG;
  const fallbackSource: 'cache' | 'embedded' = cached ? 'cache' : 'embedded';

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      brands: fallbackBrands,
      updated: false,
      source: fallbackSource,
      updatedAt: cached?.updatedAt,
    };
  }

  if (!force && sessionSyncedFromGithub) {
    return {
      brands: fallbackBrands,
      updated: false,
      source: fallbackSource,
      updatedAt: cached?.updatedAt,
    };
  }

  if (inFlightSync) {
    return inFlightSync;
  }

  inFlightSync = (async (): Promise<EvCatalogSyncResult> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REMOTE_FETCH_TIMEOUT_MS);

    try {
      const response = await fetch(REMOTE_EV_CATALOG_URL, {
        cache: 'no-store',
        signal: controller.signal,
      });
      if (!response.ok) {
        return {
          brands: fallbackBrands,
          updated: false,
          source: fallbackSource,
          updatedAt: cached?.updatedAt,
        };
      }

      const rawJson: unknown = await response.json();
      const parsed = parseRemoteCatalogPayload(rawJson);
      if (!parsed || parsed.version < EMBEDDED_CATALOG_VERSION) {
        return {
          brands: fallbackBrands,
          updated: false,
          source: fallbackSource,
          updatedAt: cached?.updatedAt,
        };
      }

      sessionSyncedFromGithub = true;
      const serializedNext = JSON.stringify(parsed.brands);
      const serializedPrev = JSON.stringify(fallbackBrands);
      const changed = serializedNext !== serializedPrev;

      writeCatalogCache(parsed);

      return {
        brands: parsed.brands,
        updated: changed || !cached,
        source: 'github',
        updatedAt: parsed.updatedAt,
      };
    } catch {
      return {
        brands: fallbackBrands,
        updated: false,
        source: fallbackSource,
        updatedAt: cached?.updatedAt,
      };
    } finally {
      clearTimeout(timer);
      inFlightSync = null;
    }
  })();

  return inFlightSync;
}
