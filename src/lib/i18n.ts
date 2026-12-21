export type Lang = "EN" | "FR";

const STORAGE_KEY = "triio_lang";
const EVENT_NAME = "triio:lang-changed";

export function getSavedLang(): Lang {
  if (typeof window === "undefined") return "EN";
  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    return val === "FR" ? "FR" : "EN";
  } catch {
    return "EN";
  }
}

export function saveLang(lang: Lang): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: lang }));
  } catch {
    // ignore storage errors
  }
}

export function subscribeSavedLang(cb: (lang: Lang) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = (e: Event) => {
    const next = (e as CustomEvent<Lang>).detail;
    cb(next === "FR" ? "FR" : "EN");
  };
  window.addEventListener(EVENT_NAME, handler);
  return () => window.removeEventListener(EVENT_NAME, handler);
}

export const UI_TEXT = {
  EN: {
    navHome: "Home",
    navCategories: "Categories",
    navVehicleParts: "Vehicle Parts",
    navBuyers: "For Buyers",
    navSellers: "For Sellers",
    navAbout: "About Us",
    navContact: "Contact",
    login: "Login",
    register: "Register",
    account: "Account",
    signOut: "Sign Out",
    heroLine1: "Right Parts.",
    heroLine2: "Smarter Connections.",
    heroSubtitle:
      "Buy and sell automotive parts with confidence. Fast. Secure. Across the region.",
    byVehicle: "By Vehicle",
    byVin: "By Plate / VIN",
    findParts: "Find Parts",
    shopByCategory: "Shop by",
    categoryWord: "Category",
    viewAllCategories: "View All Categories",
    popularParts: "Popular",
    autoPartsWord: "Auto Parts",
    browseAllParts: "Browse All Parts",
  },
  FR: {
    navHome: "Accueil",
    navCategories: "Catégories",
    navVehicleParts: "Par Véhicule",
    navBuyers: "Acheteurs",
    navSellers: "Vendeurs",
    navAbout: "À propos",
    navContact: "Contact",
    login: "Connexion",
    register: "Inscription",
    account: "Compte",
    signOut: "Déconnexion",
    heroLine1: "Bonnes Pièces.",
    heroLine2: "Connexions Intelligentes.",
    heroSubtitle:
      "Achetez et vendez des pièces auto en toute confiance. Rapide. Sécurisé.",
    byVehicle: "Par Véhicule",
    byVin: "Par Plaque / VIN",
    findParts: "Trouver",
    shopByCategory: "Acheter par",
    categoryWord: "Catégorie",
    viewAllCategories: "Voir Toutes les Catégories",
    popularParts: "Pièces",
    autoPartsWord: "Populaires",
    browseAllParts: "Parcourir Tout",
  },
} as const;
