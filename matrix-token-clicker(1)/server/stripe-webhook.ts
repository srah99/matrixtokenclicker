import express from 'express';
import Stripe from 'stripe';
import { createPaymentHistory, getGameProgress, updateGameProgress, createAdminTracking, getDb } from './db';
import { users } from '../drizzle/schema';
import { eq } from 'drizzle-orm';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2025-10-29.clover',
});

export const stripeWebhookRouter = express.Router();

stripeWebhookRouter.post(
  '/webhook',
  express.raw({ type: 'application/json' }),
  async (req, res) => {
    const sig = req.headers['stripe-signature'];

    if (!sig) {
      console.error('[Webhook] Missing stripe-signature header');
      return res.status(400).send('Missing signature');
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET || ''
      );
    } catch (err: any) {
      console.error('[Webhook] Signature verification failed:', err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // CRITICAL: Handle test events
    if (event.id.startsWith('evt_test_')) {
      console.log('[Webhook] Test event detected, returning verification response');
      return res.json({ 
        verified: true,
      });
    }

    console.log('[Webhook] Received event:', event.type, event.id);

    try {
      switch (event.type) {
        case 'checkout.session.completed': {
          const session = event.data.object as Stripe.Checkout.Session;
          
          // Extract metadata
          const userId = session.metadata?.user_id;
          const tokenAmount = session.metadata?.token_amount;
          
          if (!userId || !tokenAmount) {
            console.error('[Webhook] Missing metadata in checkout session');
            break;
          }

          const userIdNum = parseInt(userId);
          const tokenAmountNum = parseInt(tokenAmount);

          // Record payment
          await createPaymentHistory({
            userId: userIdNum,
            amount: session.amount_total || 0,
            tokensReceived: tokenAmountNum,
            stripePaymentId: session.payment_intent as string,
            status: 'completed',
          });

          // Add tokens to user's game progress
          const progress = await getGameProgress(userIdNum);
          if (progress) {
            await updateGameProgress(progress.id, {
              tokens: progress.tokens + tokenAmountNum,
            });
          }

          // Track purchase
          await createAdminTracking({
            userId: userIdNum,
            action: 'purchase_completed',
          });

          // Update user's Stripe customer ID if not already set
          if (session.customer) {
            const db = await getDb();
            if (db) {
              await db.update(users)
                .set({ stripeCustomerId: session.customer as string })
                .where(eq(users.id, userIdNum));
            }
          }

          console.log(`[Webhook] Payment completed for user ${userId}: ${tokenAmountNum} tokens`);
          break;
        }

        case 'payment_intent.succeeded': {
          const paymentIntent = event.data.object as Stripe.PaymentIntent;
          console.log('[Webhook] Payment intent succeeded:', paymentIntent.id);
          break;
        }

        case 'payment_intent.payment_failed': {
          const paymentIntent = event.data.object as Stripe.PaymentIntent;
          console.error('[Webhook] Payment failed:', paymentIntent.id);
          break;
        }

        default:
          console.log(`[Webhook] Unhandled event type: ${event.type}`);
      }

      res.json({ received: true });
    } catch (error) {
      console.error('[Webhook] Error processing event:', error);
      res.status(500).send('Webhook processing failed');
    }
  }
);
