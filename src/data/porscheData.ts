export type PaintKey = "crayon" | "jet" | "guards" | "shark";
export type PackKey = "standard" | "weissach";
export type ModelKey = "911-gt3" | "taycan-turbo-gt" | "718-spyder-rs";
export type LightingMoodKey = "stuttgart" | "alpine" | "circuit";
export type CameraShotKey = "scroll" | "front" | "profile" | "rear" | "wheel";

export interface LightingMood {
  key: LightingMoodKey;
  label: string;
  bg: string;
  fog: string;
  ceilingColor: string;
  keyColor: string;
  fillColor: string;
  rimColor: string;
  floorColor: string;
  exposure: number;
}

export const LIGHTING_MOODS: Record<LightingMoodKey, LightingMood> = {
  stuttgart: {
    key: "stuttgart",
    label: "Estudio Stuttgart",
    bg: "#090b0f",
    fog: "#090b0f",
    ceilingColor: "#f7f9fc",
    keyColor: "#ffffff",
    fillColor: "#dce6f5",
    rimColor: "#c8102e",
    floorColor: "#0d1016",
    exposure: 1.12,
  },
  alpine: {
    key: "alpine",
    label: "Atardecer alpino",
    bg: "#100c0b",
    fog: "#100c0b",
    ceilingColor: "#ffe8d1",
    keyColor: "#ffd2a6",
    fillColor: "#b8cbe8",
    rimColor: "#ff6b3d",
    floorColor: "#141010",
    exposure: 1.15,
  },
  circuit: {
    key: "circuit",
    label: "Noche circuito",
    bg: "#06080d",
    fog: "#06080d",
    ceilingColor: "#d6e4ff",
    keyColor: "#e6f0ff",
    fillColor: "#8fb3e8",
    rimColor: "#e61938",
    floorColor: "#080b11",
    exposure: 1.06,
  },
};

export const CAMERA_SHOTS: { key: CameraShotKey; label: string }[] = [
  { key: "scroll", label: "Scroll 360°" },
  { key: "front", label: "Frontal" },
  { key: "profile", label: "Perfil" },
  { key: "rear", label: "Zaga" },
  { key: "wheel", label: "Detalle llanta" },
];

export interface PorschePaint {
  key: PaintKey;
  label: string;
  hex: string;
  swatchHex: string;
  metalness: number;
  roughness: number;
  price: number;
}

export interface PorscheModel {
  key: ModelKey;
  name: string;
  shortName: string;
  category: "combustion" | "electric";
  basePrice: number;
  power: string;
  accel: string;
  topSpeed: string;
  weightKg: number;
  transmission: string;
  delivery: string;
  description: string;
  image: string;
}

export const PAINTS: Record<PaintKey, PorschePaint> = {
  crayon: {
    key: "crayon",
    label: "Crayón",
    hex: "#c9c6be",
    swatchHex: "#c9c6be",
    metalness: 0.22,
    roughness: 0.24,
    price: 3850,
  },
  jet: {
    key: "jet",
    label: "Negro Jet",
    hex: "#181a1f",
    swatchHex: "#1c1f26",
    metalness: 0.65,
    roughness: 0.16,
    price: 1420,
  },
  guards: {
    key: "guards",
    label: "Rojo Guardia",
    hex: "#b80f28",
    swatchHex: "#c8102e",
    metalness: 0.3,
    roughness: 0.18,
    price: 0,
  },
  shark: {
    key: "shark",
    label: "Azul Shark",
    hex: "#0d5ea8",
    swatchHex: "#0f6ec2",
    metalness: 0.38,
    roughness: 0.2,
    price: 4120,
  },
};

export const PACKS: Record<
  PackKey,
  { key: PackKey; label: string; price: number; weightDelta: number }
> = {
  standard: {
    key: "standard",
    label: "Equipamiento de serie",
    price: 0,
    weightDelta: 0,
  },
  weissach: {
    key: "weissach",
    label: "Paquete Weissach carbono",
    price: 18400,
    weightDelta: -15,
  },
};

export const MODELS: PorscheModel[] = [
  {
    key: "911-gt3",
    name: "Porsche 911 GT3",
    shortName: "911 GT3",
    category: "combustion",
    basePrice: 228500,
    power: "510 CV",
    accel: "3,4 s",
    topSpeed: "318 km/h",
    weightKg: 1435,
    transmission: "PDK 7 vel.",
    delivery: "Inmediata",
    description:
      "Seis cilindros bóxer atmosférico de 4,0 litros hasta 9.000 rpm con eje delantero de doble horquilla derivado de competición.",
    image: "/images/hero-911-gt3.jpg",
  },
  {
    key: "taycan-turbo-gt",
    name: "Porsche Taycan Turbo GT",
    shortName: "Taycan Turbo GT",
    category: "electric",
    basePrice: 248600,
    power: "789 CV",
    accel: "2,2 s",
    topSpeed: "305 km/h",
    weightKg: 2220,
    transmission: "Integral 800V",
    delivery: "Bajo pedido",
    description:
      "Arquitectura eléctrica de 800 voltios con suspensión Porsche Active Ride e inversor trasero de carburo de silicio.",
    image: "/images/taycan-turbo-gt.jpg",
  },
  {
    key: "718-spyder-rs",
    name: "Porsche 718 Spyder RS",
    shortName: "718 Spyder RS",
    category: "combustion",
    basePrice: 180080,
    power: "500 CV",
    accel: "3,4 s",
    topSpeed: "308 km/h",
    weightKg: 1410,
    transmission: "PDK 7 vel.",
    delivery: "Inmediata",
    description:
      "Motor central atmosférico unido a una capota manual ultraligera para una experiencia abierta sin filtros acústicos.",
    image: "/images/spyder-rs.jpg",
  },
];

export const SCROLL_CHAPTERS = [
  {
    id: "aero",
    rangeLabel: "0° — 120°",
    title: "Aerodinámica activa de circuito",
    detail:
      "El eje delantero de doble horquilla y el difusor frontal canalizan el aire hacia los pasos de rueda reduciendo la elevación a alta velocidad.",
    metricLabel: "Carga aerodinámica",
    metricValue: "+50 %",
  },
  {
    id: "silhouette",
    rangeLabel: "120° — 240°",
    title: "Silueta fastback y llantas monotuerca",
    detail:
      "Línea continua 911 esculpida en aluminio y CFRP con llantas forjadas de 20 y 21 pulgadas con bloqueo central y pinzas monobloque.",
    metricLabel: "Régimen máximo",
    metricValue: "9.000 rpm",
  },
  {
    id: "wing",
    rangeLabel: "240° — 360°",
    title: "Alerón cuello de cisne y barra LED",
    detail:
      "Los soportes superiores liberan el flujo bajo el plano principal del alerón mientras la firma luminosa continua define la zaga.",
    metricLabel: "Velocidad punta",
    metricValue: "318 km/h",
  },
];

export function formatEuro(amount: number): string {
  return `${new Intl.NumberFormat("es-ES").format(Math.round(amount))} €`;
}
