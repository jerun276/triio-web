export interface SavedVehicle {
  makeId: string;
  makeName: string;
  modelId?: string;
  modelName?: string;
  year?: string;
  label: string;
}

const STORAGE_KEY = "triio_saved_vehicle";
const EVENT_NAME = "triio:vehicle-changed";

export function formatVehicleLabel(v: {
  makeName?: string;
  modelName?: string;
  year?: string;
}): string {
  return [v.year, v.makeName, v.modelName].filter(Boolean).join(" ").trim();
}

export function getSavedVehicle(): SavedVehicle | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedVehicle;
    if (!parsed || !parsed.makeId || !parsed.makeName) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveVehicle(vehicle: SavedVehicle | null): void {
  if (typeof window === "undefined") return;
  try {
    if (vehicle) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(vehicle));
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: vehicle }));
  } catch {
    // ignore storage quota errors
  }
}

export function subscribeSavedVehicle(
  cb: (vehicle: SavedVehicle | null) => void
): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = (e: Event) => {
    const custom = e as CustomEvent<SavedVehicle | null>;
    cb(custom.detail ?? getSavedVehicle());
  };
  window.addEventListener(EVENT_NAME, handler);
  return () => window.removeEventListener(EVENT_NAME, handler);
}
