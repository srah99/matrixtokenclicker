import { eq, and, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users, 
  gameProgress, 
  GameProgress, 
  InsertGameProgress,
  paymentHistory,
  PaymentHistory,
  InsertPaymentHistory,
  adminTracking,
  AdminTracking,
  InsertAdminTracking,
  leaderboard,
  Leaderboard,
  InsertLeaderboard
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "firstName", "lastName", "dateOfBirth", "country", "city", "phoneNumber", "cardLast4", "cardBrand", "stripeCustomerId"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Game Progress Functions
export async function getGameProgress(userId?: number, sessionId?: string): Promise<GameProgress | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  let result;
  if (userId) {
    result = await db.select().from(gameProgress).where(eq(gameProgress.userId, userId)).limit(1);
  } else if (sessionId) {
    result = await db.select().from(gameProgress).where(eq(gameProgress.sessionId, sessionId)).limit(1);
  } else {
    return undefined;
  }

  return result.length > 0 ? result[0] : undefined;
}

export async function createGameProgress(data: InsertGameProgress): Promise<GameProgress> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(gameProgress).values(data);
  const insertedId = Number(result[0].insertId);
  
  const created = await db.select().from(gameProgress).where(eq(gameProgress.id, insertedId)).limit(1);
  return created[0];
}

export async function updateGameProgress(id: number, data: Partial<InsertGameProgress>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(gameProgress).set(data).where(eq(gameProgress.id, id));
}

export async function migrateGuestProgress(sessionId: string, userId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(gameProgress).set({ userId, sessionId: null }).where(eq(gameProgress.sessionId, sessionId));
}

// Payment History Functions
export async function createPaymentHistory(data: InsertPaymentHistory): Promise<PaymentHistory> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(paymentHistory).values(data);
  const insertedId = Number(result[0].insertId);
  
  const created = await db.select().from(paymentHistory).where(eq(paymentHistory.id, insertedId)).limit(1);
  return created[0];
}

export async function getPaymentHistory(userId: number): Promise<PaymentHistory[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(paymentHistory).where(eq(paymentHistory.userId, userId)).orderBy(desc(paymentHistory.createdAt));
}

export async function getAllPaymentHistory(): Promise<PaymentHistory[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(paymentHistory).orderBy(desc(paymentHistory.createdAt));
}

// Admin Tracking Functions
export async function createAdminTracking(data: InsertAdminTracking): Promise<void> {
  const db = await getDb();
  if (!db) return;

  try {
    await db.insert(adminTracking).values(data);
  } catch (error) {
    console.error("[Database] Failed to create admin tracking:", error);
  }
}

export async function getAdminTracking(userId?: number): Promise<AdminTracking[]> {
  const db = await getDb();
  if (!db) return [];

  if (userId) {
    return await db.select().from(adminTracking).where(eq(adminTracking.userId, userId)).orderBy(desc(adminTracking.createdAt));
  }

  return await db.select().from(adminTracking).orderBy(desc(adminTracking.createdAt)).limit(1000);
}

// Leaderboard Functions
export async function upsertLeaderboard(data: InsertLeaderboard): Promise<void> {
  const db = await getDb();
  if (!db) return;

  try {
    if (data.userId) {
      // Update existing entry for authenticated user
      const existing = await db.select().from(leaderboard).where(eq(leaderboard.userId, data.userId)).limit(1);
      if (existing.length > 0) {
        await db.update(leaderboard).set(data).where(eq(leaderboard.userId, data.userId));
        return;
      }
    } else if (data.sessionId) {
      // Update existing entry for guest
      const existing = await db.select().from(leaderboard).where(eq(leaderboard.sessionId, data.sessionId)).limit(1);
      if (existing.length > 0) {
        await db.update(leaderboard).set(data).where(eq(leaderboard.sessionId, data.sessionId));
        return;
      }
    }
    
    // Insert new entry
    await db.insert(leaderboard).values(data);
  } catch (error) {
    console.error("[Database] Failed to upsert leaderboard:", error);
  }
}

export async function getLeaderboard(theme?: 'matrix' | 'luckycat', limit: number = 100): Promise<Leaderboard[]> {
  const db = await getDb();
  if (!db) return [];

  let query = db.select().from(leaderboard);
  
  if (theme) {
    query = query.where(eq(leaderboard.theme, theme)) as any;
  }
  
  return await query.orderBy(desc(leaderboard.level), desc(leaderboard.tokens)).limit(limit);
}

export async function getPlayerRank(userId?: number, sessionId?: string, theme?: 'matrix' | 'luckycat'): Promise<number> {
  const db = await getDb();
  if (!db) return 0;

  try {
    let allPlayers = await getLeaderboard(theme, 10000);
    
    const playerIndex = allPlayers.findIndex(p => 
      (userId && p.userId === userId) || (sessionId && p.sessionId === sessionId)
    );
    
    return playerIndex >= 0 ? playerIndex + 1 : 0;
  } catch (error) {
    console.error("[Database] Failed to get player rank:", error);
    return 0;
  }
}
