export const DEMO_PASSWORD = "komsu123";

export const ADMIN_ACCOUNT = {
  phone: "0500 000 00 00",
  password: "admin1234",
  name: "Komşudan Yönetim",
} as const;

export const DEMO_ACCOUNTS = [
  {
    phone: "0532 111 22 33",
    name: "Ayşe Yılmaz",
    role: "İhtiyaç sahibi",
    area: "Kadıköy, İstanbul",
    note: "Ekmek, market ve çocuk giysisi ilanları var.",
  },
  {
    phone: "0533 222 33 44",
    name: "Mert Kaya",
    role: "Yardımsever",
    area: "Beşiktaş, İstanbul",
    note: "Yanıt verdiği ilanlarda telefon bilgisi açık.",
  },
  {
    phone: "0536 555 66 77",
    name: "Zeynep Aksoy",
    role: "Yardımsever",
    area: "Bakırköy, İstanbul",
    note: "Meyve sebze ve ayakkabı desteği veriyor.",
  },
] as const;
