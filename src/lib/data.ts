import { and, asc, desc, eq, ilike, ne, or, sql, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "@/db";
import { listingMedia, listings, messages, responses, users } from "@/db/schema";

export type BrowseFilters = {
  q?: string;
  category?: string;
  type?: string;
  city?: string;
  district?: string;
  urgency?: string;
  sort?: string;
};

const responseCountSql = sql<number>`(select count(*)::int from responses r where r.listing_id = listings.id)`;
const coverUrlSql = sql<string | null>`(select m.url from listing_media m where m.listing_id = listings.id and m.kind = 'image' order by m.position asc, m.id asc limit 1)`;
const mediaCountSql = sql<number>`(select count(*)::int from listing_media m where m.listing_id = listings.id)`;

export async function getBrowseListings(filters: BrowseFilters) {
  const conditions: SQL[] = [eq(listings.status, "acik")];

  if (filters.q) {
    const term = `%${filters.q.trim()}%`;
    const search = or(
      ilike(listings.title, term),
      ilike(listings.description, term),
      ilike(listings.district, term),
    );
    if (search) conditions.push(search);
  }
  if (filters.category) conditions.push(eq(listings.category, filters.category as never));
  if (filters.type) conditions.push(eq(listings.type, filters.type as never));
  if (filters.city) conditions.push(eq(listings.city, filters.city));
  if (filters.district) conditions.push(eq(listings.district, filters.district));
  if (filters.urgency) conditions.push(eq(listings.urgency, filters.urgency as never));

  const orderBy =
    filters.sort === "eski"
      ? [asc(listings.createdAt)]
      : filters.sort === "ilgi"
        ? [desc(responseCountSql), desc(listings.createdAt)]
        : [
            sql`case when ${listings.urgency} = 'acil' then 0 else 1 end`,
            desc(listings.createdAt),
          ];

  return db
    .select({
      listing: listings,
      ownerName: users.name,
      ownerNeighborhood: users.neighborhood,
      responseCount: responseCountSql,
      coverUrl: coverUrlSql,
      mediaCount: mediaCountSql,
    })
    .from(listings)
    .innerJoin(users, eq(listings.userId, users.id))
    .where(and(...conditions))
    .orderBy(...orderBy)
    .limit(60);
}

export type BrowseRow = Awaited<ReturnType<typeof getBrowseListings>>[number];

export async function getHomeData() {
  const [recent, statRow] = await Promise.all([
    db
      .select({
        listing: listings,
        ownerName: users.name,
        responseCount: responseCountSql,
        coverUrl: coverUrlSql,
        mediaCount: mediaCountSql,
      })
      .from(listings)
      .innerJoin(users, eq(listings.userId, users.id))
      .where(eq(listings.status, "acik"))
      .orderBy(sql`case when ${listings.urgency} = 'acil' then 0 else 1 end`, desc(listings.createdAt))
      .limit(6),
    db
      .select({
        openListings: sql<number>`(select count(*)::int from listings where status = 'acik')`,
        completedListings: sql<number>`(select count(*)::int from listings where status = 'tamamlandi')`,
        neighbors: sql<number>`(select count(*)::int from users)`,
        helps: sql<number>`(select count(*)::int from responses)`,
      })
      .from(sql`(select 1) as one`),
  ]);

  return {
    recent,
    stats: statRow[0] ?? { openListings: 0, completedListings: 0, neighbors: 0, helps: 0 },
  };
}

export async function getListingDetail(id: number, viewerId?: number) {
  const rows = await db
    .select({ listing: listings, owner: users })
    .from(listings)
    .innerJoin(users, eq(listings.userId, users.id))
    .where(eq(listings.id, id))
    .limit(1);

  const row = rows[0];
  if (!row) return null;

  const [listingResponses, myResponse, others, media] = await Promise.all([
    db
      .select({ response: responses, responder: users })
      .from(responses)
      .innerJoin(users, eq(responses.userId, users.id))
      .where(eq(responses.listingId, id))
      .orderBy(desc(responses.createdAt)),
    viewerId
      ? db
          .select()
          .from(responses)
          .where(and(eq(responses.listingId, id), eq(responses.userId, viewerId)))
          .limit(1)
      : Promise.resolve([]),
    db
      .select({
        count: sql<number>`count(*)::int`,
        districts: sql<number>`count(distinct ${users.district})::int`,
      })
      .from(listings)
      .innerJoin(users, eq(listings.userId, users.id))
      .where(and(eq(listings.status, "acik"), ne(listings.id, id))),
    db
      .select()
      .from(listingMedia)
      .where(eq(listingMedia.listingId, id))
      .orderBy(asc(listingMedia.position), asc(listingMedia.id)),
  ]);

  return {
    ...row,
    responses: listingResponses,
    media,
    myResponse: myResponse[0] ?? null,
    isOwner: viewerId === row.listing.userId,
    openNearby: others[0]?.count ?? 0,
  };
}

export async function getDashboardData(userId: number) {
  const [myListings, incoming, outgoing, summary] = await Promise.all([
    db
      .select({
        listing: listings,
        responseCount: responseCountSql,
      })
      .from(listings)
      .where(eq(listings.userId, userId))
      .orderBy(desc(listings.createdAt)),
    db
      .select({
        response: responses,
        listing: listings,
        responder: users,
        unread: sql<number>`(select count(*)::int from messages m where m.response_id = ${responses.id} and m.sender_id <> ${userId} and m.read_at is null)`,
      })
      .from(responses)
      .innerJoin(listings, eq(responses.listingId, listings.id))
      .innerJoin(users, eq(responses.userId, users.id))
      .where(eq(listings.userId, userId))
      .orderBy(desc(responses.createdAt)),
    db
      .select({
        response: responses,
        listing: listings,
        owner: users,
        unread: sql<number>`(select count(*)::int from messages m where m.response_id = ${responses.id} and m.sender_id <> ${userId} and m.read_at is null)`,
      })
      .from(responses)
      .innerJoin(listings, eq(responses.listingId, listings.id))
      .innerJoin(users, eq(responses.userId, users.id))
      .where(eq(responses.userId, userId))
      .orderBy(desc(responses.createdAt)),
    db
      .select({
        myOpen: sql<number>`(select count(*)::int from listings l where l.user_id = ${userId} and l.status <> 'tamamlandi')`,
        incomingPending: sql<number>`(select count(*)::int from responses r inner join listings l2 on r.listing_id = l2.id where l2.user_id = ${userId} and r.status <> 'tamamlandi')`,
        myResponses: sql<number>`(select count(*)::int from responses r where r.user_id = ${userId})`,
        unread: sql<number>`(select count(*)::int from messages m inner join responses r on m.response_id = r.id inner join listings l3 on r.listing_id = l3.id where m.read_at is null and m.sender_id <> ${userId} and (r.user_id = ${userId} or l3.user_id = ${userId}))`,
      })
      .from(sql`(select 1) as one`),
  ]);

  return {
    myListings,
    incoming,
    outgoing,
    summary:
      summary[0] ?? { myOpen: 0, incomingPending: 0, myResponses: 0, unread: 0 },
  };
}

export async function getConversation(responseId: number, viewerId: number) {
  const rows = await db
    .select({ response: responses, listing: listings, needOwner: users })
    .from(responses)
    .innerJoin(listings, eq(responses.listingId, listings.id))
    .innerJoin(users, eq(listings.userId, users.id))
    .where(eq(responses.id, responseId))
    .limit(1);

  const row = rows[0];
  if (!row) return null;

  const responderRows = await db
    .select()
    .from(users)
    .where(eq(users.id, row.response.userId))
    .limit(1);
  const responder = responderRows[0];
  if (!responder) return null;

  const isOwner = row.needOwner.id === viewerId;
  const isResponder = responder.id === viewerId;
  if (!isOwner && !isResponder) return null;

  const thread = await db
    .select()
    .from(messages)
    .where(eq(messages.responseId, responseId))
    .orderBy(asc(messages.createdAt));

  await db
    .update(messages)
    .set({ readAt: new Date() })
    .where(
      and(
        eq(messages.responseId, responseId),
        ne(messages.senderId, viewerId),
        sql`${messages.readAt} is null`,
      ),
    );

  return {
    response: { ...row.response, status: row.response.status },
    listing: row.listing,
    needOwner: row.needOwner,
    responder,
    isOwner,
    isResponder,
    messages: thread,
  };
}

export async function getPublicCounters() {
  const rows = await db
    .select({
      open: sql<number>`count(*)::int`,
    })
    .from(listings)
    .where(eq(listings.status, "acik"));
  return rows[0]?.open ?? 0;
}

export type AdminTab = "genel" | "kullanicilar" | "ilanlar" | "yanitlar" | "mesajlar";

export async function getAdminOverview() {
  const [stats, latestUsers, latestListings, latestResponses, latestMessages] = await Promise.all([
    db
      .select({
        users: sql<number>`(select count(*)::int from users)`,
        admins: sql<number>`(select count(*)::int from users where is_admin = true)`,
        listings: sql<number>`(select count(*)::int from listings)`,
        openListings: sql<number>`(select count(*)::int from listings where status = 'acik')`,
        responses: sql<number>`(select count(*)::int from responses)`,
        messages: sql<number>`(select count(*)::int from messages)`,
        unread: sql<number>`(select count(*)::int from messages where read_at is null)`,
        completed: sql<number>`(select count(*)::int from listings where status = 'tamamlandi')`,
      })
      .from(sql`(select 1) as one`),
    db.select().from(users).orderBy(desc(users.createdAt)).limit(200),
    db
      .select({ listing: listings, owner: users, responseCount: responseCountSql })
      .from(listings)
      .innerJoin(users, eq(listings.userId, users.id))
      .orderBy(desc(listings.createdAt))
      .limit(200),
    db
      .select({
        response: responses,
        listing: listings,
        responder: users,
        owner: alias(users, "owner_user"),
      })
      .from(responses)
      .innerJoin(listings, eq(responses.listingId, listings.id))
      .innerJoin(users, eq(responses.userId, users.id))
      .innerJoin(alias(users, "owner_user"), eq(listings.userId, alias(users, "owner_user").id))
      .orderBy(desc(responses.createdAt))
      .limit(200),
    db
      .select({ message: messages, sender: users })
      .from(messages)
      .innerJoin(users, eq(messages.senderId, users.id))
      .orderBy(desc(messages.createdAt))
      .limit(100),
  ]);

  return {
    stats:
      stats[0] ?? {
        users: 0,
        admins: 0,
        listings: 0,
        openListings: 0,
        responses: 0,
        messages: 0,
        unread: 0,
        completed: 0,
      },
    latestUsers,
    latestListings,
    latestResponses,
    latestMessages,
  };
}
