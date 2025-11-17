import { boolean, decimal, int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  // Extended profile fields
  firstName: varchar("firstName", { length: 100 }),
  lastName: varchar("lastName", { length: 100 }),
  dateOfBirth: varchar("dateOfBirth", { length: 10 }),
  country: varchar("country", { length: 100 }),
  city: varchar("city", { length: 100 }),
  phoneNumber: varchar("phoneNumber", { length: 20 }),
  // Encrypted credit card info (last 4 digits only for display)
  cardLast4: varchar("cardLast4", { length: 4 }),
  cardBrand: varchar("cardBrand", { length: 20 }),
  stripeCustomerId: varchar("stripeCustomerId", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Game progress table - tracks player's tokens, level, and multiplier
 * Supports both authenticated users and guest sessions
 */
export const gameProgress = mysqlTable("gameProgress", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId"), // null for guest players
  sessionId: varchar("sessionId", { length: 64 }), // for guest tracking
  tokens: int("tokens").default(0).notNull(),
  level: int("level").default(1).notNull(),
  multiplier: int("multiplier").default(1).notNull(),
  totalClicks: int("totalClicks").default(0).notNull(),
  theme: varchar("theme", { length: 20 }).default("matrix").notNull(), // matrix or lucky-cat
  likes: int("likes").default(0).notNull(), // for lucky cat theme
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type GameProgress = typeof gameProgress.$inferSelect;
export type InsertGameProgress = typeof gameProgress.$inferInsert;

/**
 * Payment history table - tracks all token purchases
 */
export const paymentHistory = mysqlTable("paymentHistory", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  amount: int("amount").notNull(), // in cents
  tokensReceived: int("tokensReceived").notNull(),
  stripePaymentId: varchar("stripePaymentId", { length: 100 }),
  status: varchar("status", { length: 20 }).notNull(), // pending, completed, failed
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PaymentHistory = typeof paymentHistory.$inferSelect;
export type InsertPaymentHistory = typeof paymentHistory.$inferInsert;

/**
 * Admin tracking table - stores GPS coordinates and IP addresses for security
 * Only accessible by admin accounts
 */
export const adminTracking = mysqlTable("adminTracking", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId"),
  sessionId: varchar("sessionId", { length: 64 }),
  ipAddress: varchar("ipAddress", { length: 45 }), // supports IPv6
  gpsLatitude: varchar("gpsLatitude", { length: 20 }),
  gpsLongitude: varchar("gpsLongitude", { length: 20 }),
  userAgent: text("userAgent"),
  action: varchar("action", { length: 50 }), // login, click, purchase, etc.
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AdminTracking = typeof adminTracking.$inferSelect;
export type InsertAdminTracking = typeof adminTracking.$inferInsert;

/**
 * Leaderboard table - global rankings for players
 */
export const leaderboard = mysqlTable("leaderboard", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId"),
  sessionId: varchar("sessionId", { length: 64 }),
  playerName: varchar("playerName", { length: 255 }).notNull(),
  tokens: int("tokens").default(0).notNull(),
  likes: int("likes").default(0).notNull(),
  level: int("level").default(1).notNull(),
  multiplier: int("multiplier").default(1).notNull(),
  totalClicks: int("totalClicks").default(0).notNull(),
  theme: mysqlEnum("theme", ["matrix", "luckycat"]).default("matrix").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Leaderboard = typeof leaderboard.$inferSelect;
export type InsertLeaderboard = typeof leaderboard.$inferInsert;