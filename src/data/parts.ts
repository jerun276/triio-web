export type SystemGroup = "All Systems" | "Chassis" | "Powertrain" | "Electrical";

export interface SystemCategory {
  id: string;
  name: string;
  subtitle: string;
  system: Exclude<SystemGroup, "All Systems">;
  image: string;
}

export interface PartFitment {
  make_id: string;
  make_name: string;
  model_id: string;
  model_name: string;
  year_from: number;
  year_to: number | null;
}

export interface Part {
  id: string;
  sku: string;
  oemRef: string;
  brand: string;
  name: string;
  category: string;
  categoryId?: string;
  system: Exclude<SystemGroup, "All Systems">;
  price: number;
  currency?: string;
  condition?: "new" | "used" | "refurbished";
  originalPrice?: number;
  discountPercent?: number;
  rating?: number;
  reviewsCount?: number;
  inStock: boolean;
  dispatchTime: string;
  image: string;
  compatibleMakes: string[];
  fits?: PartFitment[];
  specs: Record<string, string>;
  description: string;
}

export interface Review {
  id: string;
  author: string;
  initial: string;
  vehicle: string;
  dateLabel: string;
  quote: string;
  rating: number;
}

export const HERO_IMAGE = "/hero-car.jpg";

export const BRAND_MARQUES = [
  "PEUGEOT",
  "RENAULT",
  "CITROËN",
  "BMW",
  "MERCEDES-BENZ",
  "VOLKSWAGEN",
  "TOYOTA",
  "VALEO",
  "BREMBO",
  "BOSCH",
];

export const SYSTEM_CATEGORIES: SystemCategory[] = [
  {
    id: "braking",
    name: "Braking",
    subtitle: "Discs, Pads & Calipers",
    system: "Chassis",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrBj8gwdl4ptTC64c7bWEUmfRTbZglaYwNk8pFcMgL1hPBK87-aSunfxGZPfUOvzLv9QAVWB6e0Lyvt6thea8iQbPjsqS6vKIYJl6cmoqcs5C6V6-23ZVZNTqvRVtXl1L1CEhoIPDqRh3i3eIhDWgm66kF1X3z25TWKglF25LtknxPqxUi_p8Q_eNhhSNXzlyIyi0FkL1BunBdJBq53ccIFMhZ6iUgmj4JMirf76rqSj",
  },
  {
    id: "engine-timing",
    name: "Engine & Timing",
    subtitle: "Belts, Turbos & Plugs",
    system: "Powertrain",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrAn8WDakUw8wNLvFMZvpwK1tRBiCh9CqMwQvN1ihZbSTr4qSE3F2ZubP19wSX15w1cfzZgWa1uoHuuuj0F02nBaDrc1Om4uUoslFX7GrHIsSo1yNjEFoj2EeCP8xBwzAuOjHtg-YdJXEKq6tGB2pzssM_jnivUfW28eHv-hhbIksyVZZGJ8IqKz_kuLzYEP0iDgiTHZ4b1G1fssrt1LKPuChaidp6PMHl8xYwliREs_2Q",
  },
  {
    id: "suspension",
    name: "Suspension",
    subtitle: "Shocks, Struts & Arms",
    system: "Chassis",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrB0cwfCrZaA-nTo69-d4KgBbIjrDg4dBzvLUXVVtE5q0BsgP--wnjtJV9_0Y_m2KNVl3QNeiVlAe_4apP4IEywJJtCQ0mAurlMLSoxZZaehUJcpHfvEPl2jKwzX8awcz-y_9hIvoZWigf457ze3LdSnIQzd2kSBSvGeJrbs4PoBnybxZSrmlCNAUhpK0kBVWDmw7A3rmgYGJXI0FJSUHtFW7tmJVOYEfTznArF2hy-3lQ",
  },
  {
    id: "filtration",
    name: "Filtration",
    subtitle: "Oil, Air & Cabin Filters",
    system: "Powertrain",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrB1Cx27gu-zItNV0eRD7zLsIQEwGbwujZEhtd89RtbC8ZdEMlFg7rwUz7CZIDNywo4yJxJJOvj_s4y0901bS36K6b6gnP-w0WmS6SDCFLxEybuujMjgFYm05DqcHJq0YfespvbodPLihvoq_0IrimO6c1MR9R3zhZN5E_88ji0Y22T7zUg2oPpLS8uRSP9-0KMmMtF8jMVpSwwJX6YKaXqaK-bfHP6NQcyPQ7lL_xzr5w",
  },
  {
    id: "lighting",
    name: "Lighting",
    subtitle: "Matrix LED & Headlights",
    system: "Electrical",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrCoziYDNc_rLyPIDs7mYxOsfh7Yrg8JTQz7m6afAZKcUtuX708JypKubHKdFGr6a9MOaHpj-m11GNCKTn2zuQSi8035w_DuuW03kP3lp3B9E2ugV19kgcZa6L7SATTcQJLqnfGsWr_vt9q7cpC7fPtZov-XLOALL-g4VQ_2bzZ7BgqgMC76RXxEoj91EB943iS9DrQA-kGQi5v4AoV19q0JslPhKF0adPREOTzmEweomA",
  },
  {
    id: "electrical",
    name: "Electrical",
    subtitle: "Batteries & Alternators",
    system: "Electrical",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrCgaz_21xnUUxO-xLhdKuYug5mxQIB2hj0gwAjrtHAKsyo5YfmJVnIx6mJk9Ui7OIgft8VLOz-OSqhgGT4ysK9IgQGzLap5XsjZh6Xbwi0Y58LJW_Nqzu8fwicFRQOkalSYwLFr9gtNaNIonkhQTpjP1VRjJ0TCU6SQi9Td90TyrRdG7rk4udQPPrs-ychXlg_YyRurTZWJi0Z9lfLGEFGIGNyBWt2VUMAGFre7pUKkng",
  },
];

export const OEM_PARTS: Part[] = [
  {
    id: "1",
    sku: "BR-99824-FR",
    oemRef: "34116860017",
    brand: "BREMBO GT",
    name: "Front Ventilated Drilled Brake Discs 380mm",
    category: "braking",
    system: "Chassis",
    price: 189.0,
    originalPrice: 235.0,
    discountPercent: 20,
    rating: 4.9,
    reviewsCount: 128,
    inStock: true,
    dispatchTime: "Dispatched in 24h",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrBj8gwdl4ptTC64c7bWEUmfRTbZglaYwNk8pFcMgL1hPBK87-aSunfxGZPfUOvzLv9QAVWB6e0Lyvt6thea8iQbPjsqS6vKIYJl6cmoqcs5C6V6-23ZVZNTqvRVtXl1L1CEhoIPDqRh3i3eIhDWgm66kF1X3z25TWKglF25LtknxPqxUi_p8Q_eNhhSNXzlyIyi0FkL1BunBdJBq53ccIFMhZ6iUgmj4JMirf76rqSj",
    compatibleMakes: ["bmw", "mercedes", "audi", "volkswagen"],
    specs: {
      Diameter: "380 mm",
      Thickness: "36 mm",
      "Fitting Position": "Front Axle",
      Certification: "ECE R90 / TÜV Approved",
    },
    description:
      "High-carbon thermo-treated vented and cross-drilled brake discs engineered for rapid heat dissipation and zero fade under demanding braking.",
  },
  {
    id: "2",
    sku: "VL-87211-CP",
    oemRef: "34116889570",
    brand: "VALEO PROTECT",
    name: "Ultra-Quiet Ceramic Brake Pads",
    category: "braking",
    system: "Chassis",
    price: 78.5,
    originalPrice: 95.0,
    discountPercent: 17,
    rating: 4.8,
    reviewsCount: 94,
    inStock: true,
    dispatchTime: "Dispatched in 24h",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCG3BSfbffrEj_jU8pAgoNIDivAFdSypfpnbHkSwPLckPdzerYDzl4D_b0Yp5nB2f6mXOoMiskcOyL4ssyOUMf4HJLaX-cFNVp9nAowctabhgF_qe52xBEkB_jyu-ubXyXrAKzePcn9AeOLjxaMccMXiEi2uaLgQjLxrailVkh3yiznNkMe5HKVJZ4DsvjPCBzDBl_yn96mzlQEDlTrjdfxxaSXr5jQRsA0YrNxEHU",
    compatibleMakes: ["bmw", "peugeot", "renault", "citroen", "volkswagen"],
    specs: {
      Compound: "Low-Dust Ceramic",
      "Wear Sensor": "Prepared for wear indicator",
      "Fitting Position": "Front Axle",
      Certification: "ECE R90 Certified",
    },
    description:
      "Copper-free ceramic friction formula delivering consistent stopping power, minimal brake dust, and whisper-quiet operation.",
  },
  {
    id: "3",
    sku: "VR-58090-AGM",
    oemRef: "61216806755",
    brand: "VARTA SILVER",
    name: "AGM Start & Stop High Capacity Battery 80Ah 800A",
    category: "electrical",
    system: "Electrical",
    price: 164.0,
    originalPrice: 199.0,
    discountPercent: 18,
    rating: 5.0,
    reviewsCount: 210,
    inStock: true,
    dispatchTime: "Dispatched in 24h",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrCgaz_21xnUUxO-xLhdKuYug5mxQIB2hj0gwAjrtHAKsyo5YfmJVnIx6mJk9Ui7OIgft8VLOz-OSqhgGT4ysK9IgQGzLap5XsjZh6Xbwi0Y58LJW_Nqzu8fwicFRQOkalSYwLFr9gtNaNIonkhQTpjP1VRjJ0TCU6SQi9Td90TyrRdG7rk4udQPPrs-ychXlg_YyRurTZWJi0Z9lfLGEFGIGNyBWt2VUMAGFre7pUKkng",
    compatibleMakes: ["bmw", "mercedes", "audi", "volkswagen", "peugeot"],
    specs: {
      Voltage: "12 V",
      Capacity: "80 Ah",
      "Cold Cranking": "800 A (EN)",
      Technology: "AGM Start-Stop",
    },
    description:
      "Factory-grade Absorbent Glass Mat battery built for modern Start-Stop and mild-hybrid vehicles with high electrical demand.",
  },
  {
    id: "4",
    sku: "MF-HU7020Z",
    oemRef: "11428575211",
    brand: "MANN-FILTER",
    name: "Micro-Perforated Engine Oil Filter HU 7020 z",
    category: "filtration",
    system: "Powertrain",
    price: 14.9,
    originalPrice: 19.5,
    discountPercent: 23,
    rating: 4.9,
    reviewsCount: 312,
    inStock: true,
    dispatchTime: "Dispatched in 24h",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrB1Cx27gu-zItNV0eRD7zLsIQEwGbwujZEhtd89RtbC8ZdEMlFg7rwUz7CZIDNywo4yJxJJOvj_s4y0901bS36K6b6gnP-w0WmS6SDCFLxEybuujMjgFYm05DqcHJq0YfespvbodPLihvoq_0IrimO6c1MR9R3zhZN5E_88ji0Y22T7zUg2oPpLS8uRSP9-0KMmMtF8jMVpSwwJX6YKaXqaK-bfHP6NQcyPQ7lL_xzr5w",
    compatibleMakes: ["bmw", "volkswagen", "audi", "mercedes", "toyota"],
    specs: {
      "Filter Type": "Metal-Free Cartridge",
      Height: "102 mm",
      "Outer Diameter": "65 mm",
      "Gasket Included": "Yes (Viton O-Ring)",
    },
    description:
      "Original equipment filtration media engineered to trap microscopic combustion residues and protect turbocharger bearings.",
  },
  {
    id: "5",
    sku: "BL-22-18342",
    oemRef: "31316873798",
    brand: "BILSTEIN B4",
    name: "Twin-Tube OE Gas Replacement Shock Absorber Pair",
    category: "suspension",
    system: "Chassis",
    price: 142.0,
    originalPrice: 175.0,
    discountPercent: 19,
    rating: 4.9,
    reviewsCount: 78,
    inStock: true,
    dispatchTime: "Dispatched in 24h",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrB0cwfCrZaA-nTo69-d4KgBbIjrDg4dBzvLUXVVtE5q0BsgP--wnjtJV9_0Y_m2KNVl3QNeiVlAe_4apP4IEywJJtCQ0mAurlMLSoxZZaehUJcpHfvEPl2jKwzX8awcz-y_9hIvoZWigf457ze3LdSnIQzd2kSBSvGeJrbs4PoBnybxZSrmlCNAUhpK0kBVWDmw7A3rmgYGJXI0FJSUHtFW7tmJVOYEfTznArF2hy-3lQ",
    compatibleMakes: ["bmw", "mercedes", "audi", "volkswagen"],
    specs: {
      "Damper Type": "Gas Pressure Twin-Tube",
      "Fitting Position": "Front Axle (Left & Right)",
      "Mounting Type": "Top Pin / Bottom Eye",
      Warranty: "3-Year Manufacturer",
    },
    description:
      "Restores factory-fresh damping force and precise steering response with Bilstein gas-pressure technology.",
  },
  {
    id: "6",
    sku: "MM-71402-LD",
    oemRef: "63119481701",
    brand: "MAGNETI MARELLI",
    name: "High-Definition Adaptive Matrix LED Headlight Unit",
    category: "lighting",
    system: "Electrical",
    price: 590.0,
    originalPrice: 720.0,
    discountPercent: 18,
    rating: 5.0,
    reviewsCount: 45,
    inStock: true,
    dispatchTime: "Dispatched in 24h",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrCoziYDNc_rLyPIDs7mYxOsfh7Yrg8JTQz7m6afAZKcUtuX708JypKubHKdFGr6a9MOaHpj-m11GNCKTn2zuQSi8035w_DuuW03kP3lp3B9E2ugV19kgcZa6L7SATTcQJLqnfGsWr_vt9q7cpC7fPtZov-XLOALL-g4VQ_2bzZ7BgqgMC76RXxEoj91EB943iS9DrQA-kGQi5v4AoV19q0JslPhKF0adPREOTzmEweomA",
    compatibleMakes: ["bmw", "audi", "mercedes", "peugeot"],
    specs: {
      Technology: "Adaptive Matrix LED",
      "Color Temp": "6000K Daylight White",
      "Fitting Side": "Right / Passenger",
      Homologation: "ECE / SAE Certified",
    },
    description:
      "Precision polycarbonate adaptive LED assembly with dynamic cornering light and glare-free high beam assist.",
  },
  {
    id: "7",
    sku: "BS-09860-48",
    oemRef: "0986048180",
    brand: "BOSCH ORIGIN",
    name: "Heavy-Duty 14V 150A Alternator with Freewheel Pulley",
    category: "electrical",
    system: "Electrical",
    price: 215.0,
    originalPrice: 265.0,
    discountPercent: 19,
    rating: 4.8,
    reviewsCount: 62,
    inStock: true,
    dispatchTime: "Dispatched in 24h",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDoa-S5uYYjAIsP6LECMsSt1Naob-O4EX3h3drOUvyBcX-hlCKfOGyBgHSs8SNbKDkKo_q3GvSzTIVArtdKeyNZ5NQg0S10SUfj3bmBnB21PgpmP-1wy2itNVumsLo64SYgpjbLmRcF2Vugs5wsa2QMDP5Cjgwrl7fDCr3HD_ZnAE1-86VvKZHh__xpRY-49_U3juBpw-thQcvEIemvuz0P2zmIyUR8Ps7Zpp8q074",
    compatibleMakes: ["bmw", "renault", "peugeot", "volkswagen", "citroen"],
    specs: {
      Voltage: "14 V",
      "Charging Current": "150 A",
      "Pulley Type": "6-Rib Freewheel",
      "Rotation Direction": "Clockwise",
    },
    description:
      "OE-validated high-output alternator engineered for thermal stability and reduced belt vibration.",
  },
  {
    id: "8",
    sku: "VL-73291-RC",
    oemRef: "17118672104",
    brand: "VALEO ENGINECOOL",
    name: "Brazed Aluminum Engine Cooling Radiator",
    category: "engine-timing",
    system: "Powertrain",
    price: 119.0,
    originalPrice: 145.0,
    discountPercent: 18,
    rating: 4.7,
    reviewsCount: 51,
    inStock: true,
    dispatchTime: "Dispatched in 24h",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuB_cDzGMNkvvGsXgHtgQFY9AYgVYtQ8drZskcF0iBh6rbuTYUlAylpuQhyjpfBbP6U8EWAydzEoS3SrJJf-kEmuOBpAOgOGjbvU8e5lEXof54oVKzSPLRpshSlL6wdx5o-eW1K_JYUAwfAbSqbTI6QSBep6h6_K0w5XDlI9JJv9el1fRKRhI-8dx67eio86p94Dlrev3AYNjeur7yZvO2T2fgM4j4Tbk2jLxDdoV9A",
    compatibleMakes: ["bmw", "peugeot", "renault", "toyota", "volkswagen"],
    specs: {
      "Core Material": "Brazed Aluminum",
      "Core Dimensions": "600 × 415 × 26 mm",
      "Transmission Fit": "Manual & Automatic",
      "Pressure Tested": "100% Factory Tested",
    },
    description:
      "Lightweight brazed aluminum cooling core providing maximum thermal conductivity and corrosion resistance.",
  },
];

export const VERIFIED_REVIEWS: Review[] = [
  {
    id: "r1",
    author: "Marcus D.",
    initial: "M",
    vehicle: "BMW 4 Series Gran Coupé Owner",
    dateLabel: "Verified Review • 3 days ago",
    quote:
      "“Ordered a full set of Brembo drilled discs and pads on Tuesday at 2 PM for my BMW 420d. Delivered next morning at 10 AM. Parts fit with absolute factory precision.”",
    rating: 5,
  },
  {
    id: "r2",
    author: "Anthony R.",
    initial: "A",
    vehicle: "Porsche Macan S Owner",
    dateLabel: "Verified Review • 1 week ago",
    quote:
      "“I had a query about alternator compatibility with my chassis code. Technical support called me back within 5 minutes to verify the exact OEM reference. Outstanding service.”",
    rating: 5,
  },
  {
    id: "r3",
    author: "Christopher L.",
    initial: "C",
    vehicle: "Peugeot 508 PSE Owner",
    dateLabel: "Verified Review • 2 weeks ago",
    quote:
      "“Substantially more affordable than main dealership quotes for identical genuine tier-1 components. Filter package and Bilstein dampers fitted without any hitch.”",
    rating: 5,
  },
];

export const TRUST_PILLARS = [
  {
    icon: "local_shipping",
    title: "24/48H Express Logistics",
    description:
      "Same-day priority dispatch across Europe for all orders placed before 3 PM, complete with live tracking.",
  },
  {
    icon: "verified",
    title: "100% Genuine Origin",
    description:
      "Full anti-counterfeit traceability, strict compliance with original manufacturer specs, and CE/TÜV approval.",
  },
  {
    icon: "credit_card",
    title: "100% Secure Checkout",
    description:
      "3D Secure 2.0 protocol, 256-bit bank SSL encryption, and flexible split-payment solutions with zero fees.",
  },
  {
    icon: "assignment_return",
    title: "30-Day Hassle-Free Returns",
    description:
      "Right of return guaranteed with prepaid return label included and rapid refund processed within 5 business days.",
  },
  {
    icon: "support_agent",
    title: "Dedicated Master Techs",
    description:
      "Senior technical specialists available to verify your VIN cross-references and guide your mechanical installation.",
  },
];
