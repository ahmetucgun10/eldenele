export type CategorySlug =
  | "esya"
  | "giysi"
  | "ayakkabi"
  | "meyve_sebze"
  | "ekmek"
  | "market"
  | "diger";

export type CategoryMeta = {
  slug: CategorySlug;
  label: string;
  short: string;
  emoji: string;
  description: string;
  gradient: string;
  chip: string;
  unit: string;
};

export const CATEGORIES: CategoryMeta[] = [
  {
    slug: "market",
    label: "Market İhtiyaçları",
    short: "Market",
    emoji: "🛒",
    description: "Temel gıda, temizlik ve mutfak ihtiyaçları",
    gradient: "from-[#1f6e52] to-[#3f9a76]",
    chip: "bg-[#e7f1ea] text-[#1b5c45]",
    unit: "poşet",
  },
  {
    slug: "meyve_sebze",
    label: "Meyve & Sebze",
    short: "Meyve Sebze",
    emoji: "🍅",
    description: "Pazardan bir poşet taze meyve sebze",
    gradient: "from-[#c1502e] to-[#e58a4d]",
    chip: "bg-[#fbeade] text-[#9c4526]",
    unit: "poşet",
  },
  {
    slug: "ekmek",
    label: "Fırından Ekmek",
    short: "Ekmek",
    emoji: "🥖",
    description: "Fırından sıcak ekmek ve hamur işi",
    gradient: "from-[#a97a2c] to-[#d8a552]",
    chip: "bg-[#fbf0d9] text-[#8a611c]",
    unit: "ekmek",
  },
  {
    slug: "giysi",
    label: "Giysi",
    short: "Giysi",
    emoji: "🧥",
    description: "Mont, kazak, çocuk kıyafeti ve daha fazlası",
    gradient: "from-[#3f5c8a] to-[#6d8cc0]",
    chip: "bg-[#e8eef8] text-[#33496e]",
    unit: "parça",
  },
  {
    slug: "ayakkabi",
    label: "Ayakkabı",
    short: "Ayakkabı",
    emoji: "👟",
    description: "Her mevsim ayakkabı, bot ve terlik",
    gradient: "from-[#5d4a7c] to-[#9279b5]",
    chip: "bg-[#efe9f8] text-[#4a3a65]",
    unit: "çift",
  },
  {
    slug: "esya",
    label: "Ev Eşyası",
    short: "Eşya",
    emoji: "🪑",
    description: "Mobilya, beyaz eşya, bebek eşyası",
    gradient: "from-[#7a5a3a] to-[#b58a5c]",
    chip: "bg-[#f4ece2] text-[#64482e]",
    unit: "parça",
  },
  {
    slug: "diger",
    label: "Diğer Yardımlar",
    short: "Diğer",
    emoji: "🤝",
    description: "Nakliye, gönüllü destek, her türlü ihtiyaç",
    gradient: "from-[#2f6f77] to-[#5da3a8]",
    chip: "bg-[#e4f2f3] text-[#255a60]",
    unit: "destek",
  },
];

export const CATEGORY_MAP: Record<string, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((category) => [category.slug, category]),
);

export function categoryMeta(slug: string): CategoryMeta {
  return CATEGORY_MAP[slug] ?? CATEGORIES[CATEGORIES.length - 1];
}

export const URGENCIES = [
  { value: "normal", label: "Normal", chip: "bg-[#eef2ef] text-[#3c5348]" },
  { value: "acil", label: "Acil", chip: "bg-[#fde8e3] text-[#a63a20]" },
] as const;

export const LISTING_STATUSES = [
  { value: "acik", label: "Yardım bekliyor", chip: "bg-[#e7f1ea] text-[#1b5c45]" },
  { value: "yolda", label: "Yardım yolda", chip: "bg-[#fbf0d9] text-[#8a611c]" },
  { value: "tamamlandi", label: "Tamamlandı", chip: "bg-[#eceff1] text-[#465a63]" },
] as const;

export const RESPONSE_STATUSES = [
  { value: "bekliyor", label: "Yanıt bekliyor", chip: "bg-[#fbf0d9] text-[#8a611c]" },
  { value: "kabul", label: "Kabul edildi", chip: "bg-[#e7f1ea] text-[#1b5c45]" },
  { value: "tamamlandi", label: "Yardım tamamlandı", chip: "bg-[#e4f2f3] text-[#255a60]" },
  { value: "iptal", label: "Vazgeçildi", chip: "bg-[#eceff1] text-[#465a63]" },
] as const;

export const ROLES = [
  {
    value: "ihtiyac",
    label: "İhtiyaç sahibiyim",
    description: "İhtiyacımı ilan olarak paylaşıp komşularımdan destek istiyorum.",
    emoji: "🤲",
  },
  {
    value: "yardimci",
    label: "Yardımseverim",
    description: "Çevremdeki ihtiyaçlara destek olmak, ilanları yanıtlamak istiyorum.",
    emoji: "💚",
  },
  {
    value: "her_ikisi",
    label: "İkisi de",
    description: "Hem ihtiyaç paylaşayım hem de elimden geldiğince yardım edeyim.",
    emoji: "🤝",
  },
] as const;

export function roleLabel(role: string): string {
  return ROLES.find((item) => item.value === role)?.label ?? "Komşu";
}
