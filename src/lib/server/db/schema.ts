import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const subscribers = sqliteTable("subscribers", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  status: text("status", { enum: ["pending", "confirmed"] }).notNull(),
  locale: text("locale", { enum: ["de", "en"] })
    .notNull()
    .default("de"),
  consentVersion: text("consent_version").notNull(),
  createdAt: integer("created_at").notNull(),
  confirmedAt: integer("confirmed_at"),
  mailWindowStart: integer("mail_window_start"),
  mailWindowCount: integer("mail_window_count").notNull().default(0),
});

/** The last answer from GitHub about releases, one row per app. */
export const releaseCache = sqliteTable("release_cache", {
  id: text("id").primaryKey(),
  data: text("data").notNull(),
  checkedAt: integer("checked_at").notNull(),
});
