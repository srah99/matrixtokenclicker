import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { getGameProgress, createGameProgress, updateGameProgress, migrateGuestProgress, createPaymentHistory, getPaymentHistory, getAllPaymentHistory, createAdminTracking, getAdminTracking, upsertLeaderboard, getLeaderboard as getLeaderboardData, getPlayerRank, getDb } from './db';
import { users } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import Stripe from "stripe";
import { TOKEN_PACKAGES, getPackageById } from "./products";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2025-10-29.clover',
});

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  user: router({
    updateProfile: protectedProcedure
      .input(z.object({
        firstName: z.string().min(1),
        lastName: z.string().min(1),
        dateOfBirth: z.string().min(1),
        country: z.string().min(1),
        city: z.string().min(1),
        phoneNumber: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

        await db.update(users)
          .set({
            firstName: input.firstName,
            lastName: input.lastName,
            dateOfBirth: input.dateOfBirth,
            country: input.country,
            city: input.city,
            phoneNumber: input.phoneNumber || null,
          })
          .where(eq(users.id, ctx.user.id));

        return { success: true };
      }),
  }),

  game: router({
    // Get or create game progress
    getProgress: publicProcedure
      .input(z.object({ sessionId: z.string().optional() }).optional())
      .query(async ({ ctx, input }) => {
        const userId = ctx.user?.id;
        const sessionId = input?.sessionId;

        let progress = await getGameProgress(userId, sessionId);

        // Create new progress if not found
        if (!progress) {
          progress = await createGameProgress({
            userId: userId || null,
            sessionId: sessionId || null,
            tokens: 0,
            level: 1,
            multiplier: 1,
            totalClicks: 0,
          });
        }

        return progress;
      }),

    // Click to earn tokens
    click: publicProcedure
      .input(z.object({ sessionId: z.string().optional(), clicks: z.number().min(1).max(1000) }))
      .mutation(async ({ input, ctx }) => {
        const userId = ctx.user?.id;
        const progress = await getGameProgress(userId, input.sessionId);
        
        if (!progress) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Game progress not found' });
        }

        const tokensEarned = input.clicks * progress.multiplier;
        const newTokens = progress.tokens + tokensEarned;
        const newLikes = progress.likes + tokensEarned; // Likes earned same as tokens
        const newTotalClicks = progress.totalClicks + input.clicks;

        await updateGameProgress(progress.id, {
          tokens: newTokens,
          likes: newLikes,
          totalClicks: newTotalClicks,
        });

        return {
          success: true,
          tokensEarned,
          newTotal: newTokens,
          multiplier: progress.multiplier,
        };
      }),

    // Purchase upgrade (increase multiplier)
    purchaseUpgrade: publicProcedure
      .input(z.object({
        sessionId: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const userId = ctx.user?.id;
        const sessionId = input.sessionId;

        const progress = await getGameProgress(userId, sessionId);
        if (!progress) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Game progress not found' });
        }

        // Calculate upgrade cost and new level
        const currentLevel = progress.level;
        if (currentLevel >= 10) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Maximum level reached' });
        }

        // Cost increases exponentially: 100, 250, 500, 1000, 2000, 4000, 8000, 16000, 32000
        const upgradeCosts = [100, 250, 500, 1000, 2000, 4000, 8000, 16000, 32000];
        const upgradeCost = upgradeCosts[currentLevel - 1];

        if (progress.tokens < upgradeCost) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Not enough tokens' });
        }

        const newLevel = currentLevel + 1;
        const newMultiplier = newLevel; // Level 1 = 1x, Level 2 = 2x, ..., Level 10 = 10x
        const newTokens = progress.tokens - upgradeCost;

        await updateGameProgress(progress.id, {
          tokens: newTokens,
          level: newLevel,
          multiplier: newMultiplier,
        });

        return {
          level: newLevel,
          multiplier: newMultiplier,
          tokens: newTokens,
          cost: upgradeCost,
        };
      }),

    // Migrate guest progress to user account
    migrateProgress: protectedProcedure
      .input(z.object({ sessionId: z.string() }))
      .mutation(async ({ ctx, input }) => {
        await migrateGuestProgress(input.sessionId, ctx.user.id);
        return { success: true };
      }),

    // Get upgrade cost for next level
    getUpgradeCost: publicProcedure
      .input(z.object({ level: z.number().min(1).max(10) }))
      .query(({ input }) => {
        if (input.level >= 10) {
          return { cost: null, maxLevel: true };
        }
        const upgradeCosts = [100, 250, 500, 1000, 2000, 4000, 8000, 16000, 32000];
        return { cost: upgradeCosts[input.level - 1], maxLevel: false };
      }),
  }),

  payment: router({
    // Get payment history for current user
    getHistory: protectedProcedure.query(async ({ ctx }) => {
      return await getPaymentHistory(ctx.user.id);
    }),

    // Get available token packages
    getPackages: publicProcedure.query(() => {
      return TOKEN_PACKAGES;
    }),

    // Create Stripe checkout session
    createCheckout: protectedProcedure
      .input(z.object({
        packageId: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const pkg = getPackageById(input.packageId);
        if (!pkg) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Package not found' });
        }

        const origin = ctx.req.headers.origin || 'http://localhost:3000';

        try {
          const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
              {
                price_data: {
                  currency: 'usd',
                  product_data: {
                    name: pkg.name,
                    description: pkg.description,
                  },
                  unit_amount: Math.round(pkg.priceUSD * 100), // Convert to cents
                },
                quantity: 1,
              },
            ],
            mode: 'payment',
            success_url: `${origin}/?payment=success`,
            cancel_url: `${origin}/shop?payment=cancelled`,
            customer_email: ctx.user.email || undefined,
            client_reference_id: ctx.user.id.toString(),
            metadata: {
              user_id: ctx.user.id.toString(),
              customer_email: ctx.user.email || '',
              customer_name: ctx.user.name || '',
              token_amount: pkg.tokens.toString(),
              package_id: pkg.id,
            },
            allow_promotion_codes: true,
          });

          return {
            checkoutUrl: session.url,
            sessionId: session.id,
          };
        } catch (error: any) {
          console.error('[Stripe] Checkout session creation failed:', error);
          throw new TRPCError({ 
            code: 'INTERNAL_SERVER_ERROR', 
            message: 'Failed to create checkout session' 
          });
        }
      }),

    // Record completed payment
    recordPayment: protectedProcedure
      .input(z.object({
        stripePaymentId: z.string(),
        amount: z.number(),
        tokensReceived: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        const payment = await createPaymentHistory({
          userId: ctx.user.id,
          amount: input.amount,
          tokensReceived: input.tokensReceived,
          stripePaymentId: input.stripePaymentId,
          status: 'completed',
        });

        // Add tokens to user's game progress
        const progress = await getGameProgress(ctx.user.id);
        if (progress) {
          await updateGameProgress(progress.id, {
            tokens: progress.tokens + input.tokensReceived,
          });
        }

        // Track purchase action
        await createAdminTracking({
          userId: ctx.user.id,
          ipAddress: ctx.req.ip || ctx.req.socket.remoteAddress || null,
          action: 'purchase',
        });

        return payment;
      }),
  }),

  admin: router({
    // Package management
    createPackage: adminProcedure
      .input(z.object({
        name: z.string(),
        tokens: z.number(),
        priceUSD: z.number(),
        description: z.string(),
      }))
      .mutation(async ({ input }) => {
        // In production, this would create a Stripe product
        // For now, we'll just return success
        return { success: true, message: 'Package creation requires Stripe product setup' };
      }),

    deletePackage: adminProcedure
      .input(z.object({ packageId: z.string() }))
      .mutation(async ({ input }) => {
        // In production, this would archive the Stripe product
        return { success: true, message: 'Package deletion requires Stripe product management' };
      }),

    exportData: adminProcedure
      .mutation(async () => {
        const allPayments = await getAllPaymentHistory();
        const allTracking = await getAdminTracking();
        
        return {
          payments: allPayments,
          tracking: allTracking,
          exportedAt: new Date().toISOString(),
        };
      }),

    // Existing admin procedures
    // Get all payment history
    getAllPayments: adminProcedure.query(async () => {
      return await getAllPaymentHistory();
    }),

    // Get tracking data
    getTracking: adminProcedure
      .input(z.object({ userId: z.number().optional() }).optional())
      .query(async ({ input }) => {
        return await getAdminTracking(input?.userId);
      }),

    // Track user location
    // Submit score to leaderboard
    submitToLeaderboard: publicProcedure
      .input(z.object({
        sessionId: z.string().optional(),
        playerName: z.string(),
        theme: z.enum(['matrix', 'luckycat']),
      }))
      .mutation(async ({ input, ctx }) => {
        const userId = ctx.user?.id;
        const progress = await getGameProgress(userId, input.sessionId);
        
        if (!progress) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Game progress not found' });
        }

        await upsertLeaderboard({
          userId: userId || null,
          sessionId: input.sessionId || null,
          playerName: input.playerName,
          tokens: progress.tokens,
          likes: progress.likes,
          level: progress.level,
          multiplier: progress.multiplier,
          totalClicks: progress.totalClicks,
          theme: input.theme,
        });

        const rank = await getPlayerRank(userId, input.sessionId, input.theme);

        return {
          success: true,
          rank,
        };
      }),

    // Get leaderboard
    getLeaderboard: publicProcedure
      .input(z.object({
        theme: z.enum(['matrix', 'luckycat']).optional(),
        limit: z.number().optional(),
      }))
      .query(async ({ input }) => {
        return await getLeaderboardData(input.theme, input.limit);
      }),

    // Get player rank
    getPlayerRank: publicProcedure
      .input(z.object({
        sessionId: z.string().optional(),
        theme: z.enum(['matrix', 'luckycat']).optional(),
      }))
      .query(async ({ input, ctx }) => {
        const userId = ctx.user?.id;
        return await getPlayerRank(userId, input.sessionId, input.theme);
      }),

    trackLocation: publicProcedure
      .input(z.object({
        sessionId: z.string().optional(),
        latitude: z.string().optional(),
        longitude: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await createAdminTracking({
          userId: ctx.user?.id || null,
          sessionId: input.sessionId || null,
          ipAddress: ctx.req.ip || ctx.req.socket.remoteAddress || null,
          gpsLatitude: input.latitude || null,
          gpsLongitude: input.longitude || null,
          userAgent: ctx.req.headers['user-agent'] || null,
          action: 'location_update',
        });

        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
