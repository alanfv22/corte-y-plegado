export type Espesor = "1.2" | "1.6" | "2.0" | "3.2" | "4.65" | "6.35";

export interface MaterialData {
  pesoM2: number;
  precioKg: number;
}

export const MATERIALES_DEFAULT: Record<Espesor, MaterialData> = {
  "1.2":  { pesoM2: 10, precioKg: 5750 },
  "1.6":  { pesoM2: 13, precioKg: 5750 },
  "2.0":  { pesoM2: 17, precioKg: 5750 },
  "3.2":  { pesoM2: 25, precioKg: 4930 },
  "4.65": { pesoM2: 38, precioKg: 4930 },
  "6.35": { pesoM2: 50, precioKg: 4930 },
};

export const ESPESORES: Espesor[] = ["1.2", "1.6", "2.0", "3.2", "4.65", "6.35"];

export const STORAGE_KEY = "materiales-precios";

export function getMateriales(): Record<Espesor, MaterialData> {
  if (typeof window === "undefined") return MATERIALES_DEFAULT;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return MATERIALES_DEFAULT;
    const parsed = JSON.parse(stored) as Partial<Record<Espesor, Partial<MaterialData>>>;
    const result = { ...MATERIALES_DEFAULT };
    for (const espesor of ESPESORES) {
      const precio = parsed[espesor]?.precioKg;
      if (typeof precio === "number" && precio > 0) {
        result[espesor] = { ...result[espesor], precioKg: precio };
      }
    }
    return result;
  } catch {
    return MATERIALES_DEFAULT;
  }
}

export function saveMateriales(precios: Record<Espesor, number>): void {
  const data: Partial<Record<Espesor, { precioKg: number }>> = {};
  for (const espesor of ESPESORES) {
    data[espesor] = { precioKg: precios[espesor] };
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
