import { sql } from "drizzle-orm";
import { db } from "@/db";
import { rateLimit } from "@/db/schema";

// Contact-form messages per visitor (IP address), so a script cannot flood the inbox.

export const MESSAGES_PER_HOUR = 5;
const WINDOW_MS = 60 * 60 * 1000;

/** Counts one more message for this visitor; false once the hour's budget is used up. */
export async function contactMessageAllowed(ip: string, now = Date.now()): Promise<boolean> {
  const key = `contact-ip:${ip}`;
  // One atomic upsert in Better Auth's own rate-limit table, as for the sign-in codes.
  const result = await db.execute<{ count: number }>(sql`
    INSERT INTO ${rateLimit} (id, key, count, last_request)
    VALUES (gen_random_uuid()::text, ${key}, 1, ${now})
    ON CONFLICT (key) DO UPDATE SET
      count = CASE WHEN ${rateLimit.lastRequest} <= ${now - WINDOW_MS} THEN 1 ELSE ${rateLimit.count} + 1 END,
      last_request = CASE WHEN ${rateLimit.lastRequest} <= ${now - WINDOW_MS} THEN ${now} ELSE ${rateLimit.lastRequest} END
    RETURNING count
  `);
  return (result.rows[0]?.count ?? 0) <= MESSAGES_PER_HOUR;
}
