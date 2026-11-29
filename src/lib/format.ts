export function normalizePhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.startsWith("90") && digits.length === 12) return `0${digits.slice(2)}`;
  if (digits.length === 10 && digits.startsWith("5")) return `0${digits}`;
  return digits;
}

export function isValidPhone(input: string): boolean {
  return /^05\d{9}$/.test(normalizePhone(input));
}

export function formatPhone(input: string): string {
  const digits = normalizePhone(input);
  if (digits.length !== 11) return input;
  return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7, 9)} ${digits.slice(9, 11)}`;
}

export function maskPhone(input: string): string {
  const digits = normalizePhone(input);
  if (digits.length !== 11) return "0••• ••• •• ••";
  return `${digits.slice(0, 4)} ••• •• ${digits.slice(9, 11)}`;
}

export function phoneHref(input: string): string {
  const digits = normalizePhone(input);
  return `tel:+90${digits.slice(1)}`;
}

export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toLocaleUpperCase("tr-TR"))
    .join("");
}

const AVATAR_COLORS = [
  "bg-[#1f6e52] text-white",
  "bg-[#c1502e] text-white",
  "bg-[#3f5c8a] text-white",
  "bg-[#a97a2c] text-white",
  "bg-[#5d4a7c] text-white",
  "bg-[#2f6f77] text-white",
];

export function avatarColor(seed: string): string {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) % 9973;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}

export function timeAgo(date: Date | string): string {
  const value = typeof date === "string" ? new Date(date) : date;
  const diff = Date.now() - value.getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "az önce";
  if (minutes < 60) return `${minutes} dk önce`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} saat önce`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} gün önce`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} ay önce`;
  return value.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
}

export function formatDate(date: Date | string): string {
  const value = typeof date === "string" ? new Date(date) : date;
  return value.toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatClock(date: Date | string): string {
  const value = typeof date === "string" ? new Date(date) : date;
  return value.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
}

export function locationLabel(city: string, district: string): string {
  if (district) return `${district}, ${city}`;
  return city;
}
