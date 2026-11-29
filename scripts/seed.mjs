import "dotenv/config";
import { randomBytes, scryptSync } from "node:crypto";
import { Pool } from "pg";

const DEMO_PASSWORD = process.env.DEMO_PASSWORD;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
if (!DEMO_PASSWORD || !ADMIN_PASSWORD) {
  console.error("DEMO_PASSWORD ve ADMIN_PASSWORD ortam değişkenleri gerekli.");
  process.exit(1);
}
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

const hoursAgo = (hours) => new Date(Date.now() - hours * 60 * 60 * 1000);

const people = [
  {
    name: "Ayşe Yılmaz",
    phone: "05321112233",
    role: "ihtiyac",
    city: "İstanbul",
    district: "Kadıköy",
    neighborhood: "Caferağa",
    about: "İki çocuğuyla yaşayan bir anne. Komşuluk dayanışmasına inanıyor.",
    joined: 2200,
  },
  {
    name: "Mert Kaya",
    phone: "05332223344",
    role: "yardimci",
    city: "İstanbul",
    district: "Beşiktaş",
    neighborhood: "Gayrettepe",
    about: "Esnaf. Boş zamanlarında market ve ekmek desteği veriyor.",
    joined: 1800,
  },
  {
    name: "Fatma Demir",
    phone: "05343334455",
    role: "ihtiyac",
    city: "İstanbul",
    district: "Üsküdar",
    neighborhood: "Selami Ali",
    about: "Hasta annesine bakıyor, kızıyla birlikte yaşıyor.",
    joined: 960,
  },
  {
    name: "Emre Şahin",
    phone: "05354445566",
    role: "her_ikisi",
    city: "İstanbul",
    district: "Ataşehir",
    neighborhood: "Atatürk",
    about: "Aracıyla nakliye desteği sağlayabiliyor, kışlık giysi de ayırıyor.",
    joined: 1300,
  },
  {
    name: "Zeynep Aksoy",
    phone: "05365556677",
    role: "yardimci",
    city: "İstanbul",
    district: "Bakırköy",
    neighborhood: "Ataköy 7-8-9-10. Kısım",
    about: "Pazardan fazla alışverişlerini komşularla paylaşmayı seviyor.",
    joined: 1500,
  },
  {
    name: "Hasan Çelik",
    phone: "05376667788",
    role: "ihtiyac",
    city: "İstanbul",
    district: "Maltepe",
    neighborhood: "Bağlarbaşı",
    about: "İnşaatta çalışıyor, tek başına yaşıyor.",
    joined: 700,
  },
  {
    name: "Elif Doğan",
    phone: "05387778899",
    role: "her_ikisi",
    city: "İstanbul",
    district: "Beyoğlu",
    neighborhood: "Cihangir",
    about: "Küçük bir butik işletiyor; çocuk giysisi ve ev eşyası paylaşıyor.",
    joined: 1100,
  },
];

const listings = [
  {
    owner: "05321112233",
    type: "ihtiyac",
    category: "market",
    title: "Haftalık market alışverişi için destek",
    description:
      "İki çocuğumla yaşıyorum ve bu ay bütçem markete yetmedi. 1 poşet temel gıda yeterli olur: süt, makarna, pirinç, sıvı yağ. Caferağa'dayım, mahalle marketinin önünde buluşabiliriz. Şimdiden çok teşekkür ederim.",
    urgency: "acil",
    status: "acik",
    hours: 2,
  },
  {
    owner: "05343334455",
    type: "ihtiyac",
    category: "ekmek",
    title: "Fırından günlük 2 somun ekmek",
    description:
      "Annem hasta, günlük ekmeği almaya gücüm yetmiyor. 3 gün boyunca fırından 2 somun ekmek alabilecek bir komşu arıyorum. Üsküdar Selami Ali'deyim, fırının önünde teslim yeterli. Teşekkürler.",
    urgency: "normal",
    status: "acik",
    hours: 5,
  },
  {
    owner: "05376667788",
    type: "ihtiyac",
    category: "ayakkabi",
    title: "42 numara kışlık bot arıyorum",
    description:
      "İnşaatta çalışıyorum, kışın ayaklarım sürekli ıslanıyor. Kullanılmış ama sağlam 42 numara kışlık bot olur. Maltepe Bağlarbaşı çevresinde elden teslim alabilirim.",
    urgency: "acil",
    status: "acik",
    hours: 8,
  },
  {
    owner: "05387778899",
    type: "bagis",
    category: "giysi",
    title: "Çocuk montu ve bot bağışlamak istiyorum",
    description:
      "Kızım büyüdü; 8-10 yaş için kışlık mont ve 32 numara bot boşta. Temiz ve az kullanılmış. Cihangir'den teslim edebilirim, ihtiyacı olan komşular yanıt versin.",
    urgency: "normal",
    status: "acik",
    hours: 11,
  },
  {
    owner: "05321112233",
    type: "ihtiyac",
    category: "meyve_sebze",
    title: "Pazardan bir poşet meyve sebze",
    description:
      "Pazar tezgahları kapanırken kalan sebzeleri çok görüyorum. Bir poşet domates, salatalık ve elma bizim için yeterli olur. Kadıköy Salı Pazarı çevresindeyim, akşam alabilirim.",
    urgency: "normal",
    status: "acik",
    hours: 20,
  },
  {
    owner: "05343334455",
    type: "ihtiyac",
    category: "giysi",
    title: "9 yaş kız çocuğu için kışlık giysi",
    description:
      "Kızım için kazak ve pantolon arıyorum. Çocuğu büyüyen komşular varsa çok sevinirim. Üsküdar'dayız, uygun olduğunuz gün gelip alabilirim.",
    urgency: "normal",
    status: "acik",
    hours: 27,
  },
  {
    owner: "05332223344",
    type: "bagis",
    category: "esya",
    title: "Çalışır durumda bebek arabası",
    description:
      "Bebeğimiz büyüdü, bebek arabasını ihtiyacı olan bir aileye vermek istiyorum. Tekerlekleri ve frenleri çalışıyor. Beşiktaş Gayrettepe'den teslim alabilirsiniz, asansör var.",
    urgency: "normal",
    status: "acik",
    hours: 30,
  },
  {
    owner: "05365556677",
    type: "bagis",
    category: "meyve_sebze",
    title: "Pazardan fazla alınan sebze paylaşılacak",
    description:
      "Halden fazla alışveriş yaptım; 3-4 aileye yetecek kadar domates, biber ve patlıcan var. Ataköy'den gelip alabilirsiniz, poşetleri hazırladım.",
    urgency: "normal",
    status: "acik",
    hours: 34,
  },
  {
    owner: "05376667788",
    type: "ihtiyac",
    category: "diger",
    title: "Eşya taşımak için bir saatlik yardım",
    description:
      "Tek başıma yaşıyorum. İki koltuk ve bir masayı aynı mahallede yeni daireye taşımak için bir saatlik araçlı yardım gerekiyor. Maltepe içinde, Cumartesi sabahı uygun.",
    urgency: "acil",
    status: "acik",
    hours: 40,
  },
  {
    owner: "05321112233",
    type: "ihtiyac",
    category: "ekmek",
    title: "Fırından 2 somun ekmek",
    description:
      "Sabah fırından 2 somun ekmek alacak bir komşu arıyordum. Sağ olsun bir komşumuz ekmeği kapıya bıraktı. Destek veren herkese teşekkürler.",
    urgency: "normal",
    status: "tamamlandi",
    hours: 74,
  },
  {
    owner: "05387778899",
    type: "ihtiyac",
    category: "esya",
    title: "Okul çağı çocuk için çalışma masası",
    description:
      "Çocuğum derslerini yerde çalışıyor. Kullanmadığınız bir çalışma masası olursa çok sevinirimiz. Cihangir çevresinde elden teslim alabilirim.",
    urgency: "normal",
    status: "acik",
    hours: 48,
  },
  {
    owner: "05365556677",
    type: "bagis",
    category: "market",
    title: "Fazla alınan market ürünleri paylaşılacak",
    description:
      "İndirimden fazla aldığım süt, makarna ve sıvı yağı paylaşmak istiyorum. Son kullanma tarihleri uzun. Ataköy'de oturuyorum, ihtiyacı olan komşular yanıt versin.",
    urgency: "normal",
    status: "acik",
    hours: 52,
  },
];

const responses = [
  {
    listing: 0,
    responder: "05332223344",
    message:
      "Merhaba Ayşe hanım, market alışverişini bu akşam ben yapabilirim. Süt, makarna, pirinç ve sıvı yağ alırım. Market önünde 18.30'da buluşabiliriz.",
    status: "kabul",
    hours: 1.5,
  },
  {
    listing: 0,
    responder: "05365556677",
    message: "Ben de Kadıköy'e geçiyorum, süt ve yağı ben alabilirim.",
    status: "bekliyor",
    hours: 1,
  },
  {
    listing: 2,
    responder: "05354445566",
    message: "Aynı numaraya uyan temiz bir bot var, Ataşehir'den getirebilirim.",
    status: "kabul",
    hours: 5,
  },
  {
    listing: 1,
    responder: "05365556677",
    message: "Fırın sokağımızın başında, 3 gün boyunca ekmeği bırakabilirim.",
    status: "bekliyor",
    hours: 4,
  },
  {
    listing: 4,
    responder: "05365556677",
    message: "Cumartesi pazarından bir poşet ayırırım, akşam alabilirsiniz.",
    status: "bekliyor",
    hours: 18,
  },
  {
    listing: 9,
    responder: "05332223344",
    message: "Sabah fırından 2 ekmek alıp kapınıza bıraktım. Afiyet olsun.",
    status: "tamamlandi",
    hours: 70,
  },
  {
    listing: 5,
    responder: "05387778899",
    message:
      "Kızımın küçülen kıyafetleri var, 9 yaş tam olur. Cihangir'den Üsküdar'a geçerken bırakabilirim.",
    status: "bekliyor",
    hours: 20,
  },
  {
    listing: 3,
    responder: "05343334455",
    message: "Kızım için montu çok isterim. Üsküdar'a gelirseniz alabilirim.",
    status: "bekliyor",
    hours: 9,
  },
];

const messages = [
  {
    response: 0,
    sender: "05332223344",
    body: "Merhaba Ayşe hanım, alışveriş listesini paylaşabilir misiniz? Süt, makarna, pirinç ve sıvı yağ alayım.",
    hours: 1.4,
    read: true,
  },
  {
    response: 0,
    sender: "05321112233",
    body: "Çok teşekkür ederim Mert bey. En çok süt ve yağ lazım. Market önünde 18.30 uygun olur mu?",
    hours: 1.3,
    read: true,
  },
  {
    response: 0,
    sender: "05332223344",
    body: "18.30 harika. Poşeti market önünde teslim ederim, görüşmek üzere.",
    hours: 1.1,
    read: false,
  },
  {
    response: 2,
    sender: "05354445566",
    body: "Botları ayarladım, Cumartesi sabah getirebilirim. Maltepe'de nerede buluşalım?",
    hours: 4.5,
    read: true,
  },
  {
    response: 2,
    sender: "05376667788",
    body: "Çok teşekkür ederim kardeşim. Sahil yolundaki çay ocağının önü uygun olur.",
    hours: 4,
    read: true,
  },
  {
    response: 5,
    sender: "05321112233",
    body: "Ekmekler için çok teşekkür ederim, çocuklar çok sevindi. Allah razı olsun.",
    hours: 69,
    read: false,
  },
  {
    response: 3,
    sender: "05365556677",
    body: "Yarın sabah fırından alırım, zilinize bırakırım. Annenize de selamlar.",
    hours: 3,
    read: false,
  },
];

async function main() {
  const client = await pool.connect();
  const phones = people.map((person) => person.phone);
  try {
    await client.query("begin");
    await client.query("delete from users where phone = any($1::text[])", [phones]);

    const userIds = new Map();
    for (const person of people) {
      const result = await client.query(
        `insert into users (name, phone, password_hash, role, city, district, neighborhood, about, created_at)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         returning id`,
        [
          person.name,
          person.phone,
          hashPassword(DEMO_PASSWORD),
          person.role,
          person.city,
          person.district,
          person.neighborhood,
          person.about,
          hoursAgo(person.joined),
        ],
      );
      userIds.set(person.phone, result.rows[0].id);
    }

    const listingIds = [];
    for (const listing of listings) {
      const owner = people.find((person) => person.phone === listing.owner);
      const createdAt = hoursAgo(listing.hours);
      const result = await client.query(
        `insert into listings (user_id, type, category, title, description, urgency, city, district, neighborhood, status, created_at, updated_at)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $11)
         returning id`,
        [
          userIds.get(listing.owner),
          listing.type,
          listing.category,
          listing.title,
          listing.description,
          listing.urgency,
          owner.city,
          owner.district,
          owner.neighborhood,
          listing.status,
          createdAt,
        ],
      );
      listingIds.push(result.rows[0].id);
    }

    const responseIds = [];
    for (const response of responses) {
      const createdAt = hoursAgo(response.hours);
      const result = await client.query(
        `insert into responses (listing_id, user_id, message, status, created_at, updated_at)
         values ($1, $2, $3, $4, $5, $5)
         returning id`,
        [
          listingIds[response.listing],
          userIds.get(response.responder),
          response.message,
          response.status,
          createdAt,
        ],
      );
      responseIds.push(result.rows[0].id);
    }

    for (const message of messages) {
      const createdAt = hoursAgo(message.hours);
      await client.query(
        `insert into messages (response_id, sender_id, body, read_at, created_at)
         values ($1, $2, $3, $4, $5)`,
        [
          responseIds[message.response],
          userIds.get(message.sender),
          message.body,
          message.read ? createdAt : null,
          createdAt,
        ],
      );
    }

    await client.query(
      `insert into users (name, phone, password_hash, role, city, district, neighborhood, about, is_admin, created_at)
       values ($1, $2, $3, 'her_ikisi', 'İstanbul', 'Kadıköy', 'Caferağa', $4, true, now())
       on conflict (phone) do update set is_admin = true, password_hash = excluded.password_hash`,
      [
        "Komşudan Yönetim",
        "05000000000",
        hashPassword(ADMIN_PASSWORD),
        "Platform yöneticisi. Üye, ilan ve yanıtları denetler.",
      ],
    );

    await client.query("commit");

    const counts = await client.query(`
      select
        (select count(*) from users) as users,
        (select count(*) from listings) as listings,
        (select count(*) from responses) as responses,
        (select count(*) from messages) as messages
    `);
    console.log("Seed tamamlandı:", counts.rows[0]);
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Seed başarısız:", error);
  process.exit(1);
});
