import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", ["ihtiyac", "yardimci", "her_ikisi"]);
export const listingTypeEnum = pgEnum("listing_type", ["ihtiyac", "bagis"]);
export const listingCategoryEnum = pgEnum("listing_category", [
  "esya",
  "giysi",
  "ayakkabi",
  "meyve_sebze",
  "ekmek",
  "market",
  "diger",
]);
export const urgencyEnum = pgEnum("listing_urgency", ["normal", "acil"]);
export const listingStatusEnum = pgEnum("listing_status", ["acik", "yolda", "tamamlandi"]);
export const responseStatusEnum = pgEnum("response_status", [
  "bekliyor",
  "kabul",
  "tamamlandi",
  "iptal",
]);

export const users = pgTable(
  "users",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 120 }).notNull(),
    phone: varchar("phone", { length: 20 }).notNull(),
    passwordHash: text("password_hash").notNull(),
    role: userRoleEnum("role").notNull().default("her_ikisi"),
    city: varchar("city", { length: 80 }).notNull().default("İstanbul"),
    district: varchar("district", { length: 80 }).notNull().default(""),
    neighborhood: varchar("neighborhood", { length: 120 }).notNull().default(""),
    about: text("about").notNull().default(""),
    isAdmin: boolean("is_admin").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("users_phone_unique").on(table.phone)],
);

export const sessions = pgTable(
  "sessions",
  {
    id: serial("id").primaryKey(),
    token: varchar("token", { length: 128 }).notNull(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("sessions_token_unique").on(table.token)],
);

export const listings = pgTable(
  "listings",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: listingTypeEnum("type").notNull().default("ihtiyac"),
    category: listingCategoryEnum("category").notNull().default("market"),
    title: varchar("title", { length: 140 }).notNull(),
    description: text("description").notNull(),
    urgency: urgencyEnum("urgency").notNull().default("normal"),
    city: varchar("city", { length: 80 }).notNull().default("İstanbul"),
    district: varchar("district", { length: 80 }).notNull().default(""),
    neighborhood: varchar("neighborhood", { length: 120 }).notNull().default(""),
    status: listingStatusEnum("status").notNull().default("acik"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("listings_status_idx").on(table.status),
    index("listings_category_idx").on(table.category),
    index("listings_user_idx").on(table.userId),
  ],
);

export const responses = pgTable(
  "responses",
  {
    id: serial("id").primaryKey(),
    listingId: integer("listing_id")
      .notNull()
      .references(() => listings.id, { onDelete: "cascade" }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    message: text("message").notNull().default(""),
    status: responseStatusEnum("status").notNull().default("bekliyor"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("responses_listing_user_unique").on(table.listingId, table.userId),
    index("responses_user_idx").on(table.userId),
  ],
);

export const messages = pgTable(
  "messages",
  {
    id: serial("id").primaryKey(),
    responseId: integer("response_id")
      .notNull()
      .references(() => responses.id, { onDelete: "cascade" }),
    senderId: integer("sender_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("messages_response_idx").on(table.responseId)],
);

export const mediaKindEnum = pgEnum("media_kind", ["image", "video"]);

export const listingMedia = pgTable(
  "listing_media",
  {
    id: serial("id").primaryKey(),
    listingId: integer("listing_id")
      .notNull()
      .references(() => listings.id, { onDelete: "cascade" }),
    kind: mediaKindEnum("kind").notNull(),
    url: text("url").notNull(),
    pathname: text("pathname").notNull(),
    position: integer("position").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("listing_media_listing_idx").on(table.listingId, table.position)],
);

export type User = typeof users.$inferSelect;
export type Listing = typeof listings.$inferSelect;
export type Response = typeof responses.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type ListingMedia = typeof listingMedia.$inferSelect;
