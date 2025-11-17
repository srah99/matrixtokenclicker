# Matrix Token Clicker / Space Lucky Cat - Deployment Guide

## Overview

This guide will walk you through deploying your game website to your custom domain **kitchencattechnologies.net** and managing all aspects of your application.

---

## Table of Contents

1. [Domain Setup](#domain-setup)
2. [Publishing Your Website](#publishing-your-website)
3. [Managing Your Application](#managing-your-application)
4. [Feature Overview](#feature-overview)
5. [Security & Data Management](#security--data-management)
6. [Troubleshooting](#troubleshooting)

---

## Domain Setup

### Step 1: Configure DNS Records in Freename

1. Log in to your Freename account at https://freename.io
2. Navigate to **My Domains** → **kitchencattechnologies.net**
3. Click on **DNS Management**

### Step 2: Add DNS Records

You'll need to add the following records (exact values will be provided by Manus):

**For www subdomain:**
```
Type: CNAME
Name: www
Target: [provided by Manus in Settings → Domains]
TTL: 3600
```

**For root domain (optional):**
```
Type: A or ALIAS
Name: @ (or leave blank)
Value: [IP address provided by Manus]
TTL: 3600
```

### Step 3: Configure in Manus Dashboard

1. Open your Manus project dashboard
2. Click **Settings** (gear icon in top-right)
3. Navigate to **Domains** in the left sidebar
4. Click **"Add Custom Domain"**
5. Enter: `www.kitchencattechnologies.net`
6. Follow the DNS configuration instructions provided
7. Wait for SSL certificate to be automatically provisioned (5-15 minutes)

### Step 4: Verify DNS Propagation

DNS changes can take 15 minutes to 48 hours. Check status at:
- https://dnschecker.org
- https://www.whatsmydns.net

Or use command line:
```bash
nslookup www.kitchencattechnologies.net
```

---

## Publishing Your Website

### Creating a Checkpoint

Before publishing, you MUST create a checkpoint:

1. In the Manus dashboard, ensure all your changes are saved
2. A checkpoint has already been created with all features
3. New checkpoints can be created anytime via the Management UI

### Publishing to Production

1. Click the **"Publish"** button in the top-right of the Management UI
2. Select the checkpoint you want to publish (use the latest one)
3. Confirm the publication
4. Your website will be live at:
   - Default: `[your-project].manus.space`
   - Custom: `www.kitchencattechnologies.net` (after DNS setup)

### Updating Your Website

1. Make changes in your development environment
2. Test thoroughly using the Preview panel
3. Create a new checkpoint when satisfied
4. Click **"Publish"** and select the new checkpoint
5. Changes will be live immediately

---

## Managing Your Application

### Admin Access

As the project owner, you automatically have admin access. Admin features include:

1. **Admin Dashboard** (`/admin`):
   - View all payment history
   - Monitor user tracking data (GPS, IP addresses)
   - See game statistics

2. **Management Panel** (`/manage`):
   - Create and manage token packages
   - Export all data for backup
   - View security settings
   - Monitor database statistics

### Accessing Management Features

1. Log in to your website
2. Your account is automatically set as admin
3. Navigate to:
   - **Admin** button in header → View analytics
   - **Manage** button in header → Configure packages and data

---

## Feature Overview

### Dual Theme System

Your website includes two complete game themes:

**1. Matrix Token Clicker** (`/`)
- Collect Matrix Tokens by clicking the Matrix Cat
- Earn tokens based on your multiplier
- Upgrade to increase multiplier (1x to 10x)
- Space-themed backgrounds that change with level

**2. Space Lucky Cat** (`/lucky-cat`)
- Toss moon pies to the Lucky Cat
- Earn likes for each successful toss
- Same progression system as Matrix theme
- Animated tossing mechanics

### Sound Effects

- **Click sounds**: Play when clicking/tossing
- **Level up fanfare**: Celebratory sound when upgrading
- **Success tones**: Positive feedback for achievements
- **Error sounds**: Negative feedback for failed actions
- Powered by Web Audio API (no external files needed)
- Sounds work automatically on user interaction

### Social Sharing

Players can share their scores on:
- **Twitter/X**: Pre-formatted tweet with stats
- **Facebook**: Share to timeline
- **Native sharing**: Mobile-friendly share dialog
- **Copy to clipboard**: Share anywhere

Access via the **"Share Score"** button in the stats panel.

### Leaderboard System

Global rankings for both themes:
- **Matrix Theme Leaderboard**: Ranked by tokens and level
- **Lucky Cat Theme Leaderboard**: Ranked by likes and level
- Players can submit scores with their name
- Real-time rank updates
- Top 3 players highlighted with special badges

Access at `/leaderboard` or via the **Trophy** button in the header.

### Payment System (Stripe)

**Current Status**: Test mode (sandbox)
- Transactions are simulated and free
- No real money is charged
- Use test card: `4242 4242 4242 4242`

**To Enable Live Payments**:
1. Go to Settings → Payment in Management UI
2. Add your live Stripe keys
3. Configure webhook endpoint
4. Test with real cards

**Managing Packages**:
1. Navigate to `/manage` → Packages tab
2. Create new token packages
3. Set prices and quantities
4. Packages appear in the Shop (`/shop`)

### Guest Mode

Players can play without creating an account:
- Progress is stored in session
- **Warning**: Progress will be lost if they don't create an account
- Prominent warning displayed in header
- Easy account creation via **"Login to Save Progress"** button

### User Authentication

**Profile System** (`/profile`):
- Extended user profiles with:
  - First name, last name
  - Date of birth
  - Country, city
  - Phone number
  - Credit card information (last 4 digits only, encrypted)

**Admin Tracking**:
- GPS coordinates (with user permission)
- IP addresses
- User agent information
- All actions logged for security

---

## Security & Data Management

### Security Features

✅ **Data Encryption**: All sensitive data encrypted in database
✅ **Rate Limiting**: API rate limiting via tRPC middleware
✅ **Admin Tracking**: GPS and IP tracking for security monitoring
✅ **Payment Security**: Stripe handles all payment processing (PCI DSS compliant)
✅ **Session Management**: Secure JWT-based authentication
✅ **Role-Based Access**: Admin vs. user permissions

### Data Export

Export all data for backup:

1. Go to `/manage` → Data tab
2. Click **"Export All Data"**
3. Downloads JSON file with:
   - User profiles and progress
   - Payment history
   - Admin tracking data
   - Package configuration

### Database Access

Full database access available in Management UI:

1. Click **Database** in the Management UI
2. View/edit all tables via CRUD interface
3. Connection info in bottom-left settings
4. **Remember to enable SSL** for secure connections

---

## Troubleshooting

### Website Not Loading

**Issue**: Can't access website at custom domain

**Solutions**:
1. Check DNS propagation (can take up to 48 hours)
2. Verify DNS records are correctly configured in Freename
3. Ensure domain is added in Manus Settings → Domains
4. Check that website is published (not just in development)

### SSL Certificate Issues

**Issue**: "Not Secure" warning or certificate errors

**Solutions**:
1. Wait 15-30 minutes after DNS propagation completes
2. Verify domain points to correct Manus target
3. Check domain status in Manus Settings → Domains
4. Contact Manus support if issue persists

### Sounds Not Playing

**Issue**: Sound effects don't work

**Solutions**:
1. Sounds require user interaction (browser autoplay policy)
2. Click anywhere on the page first to enable audio
3. Check browser console for errors
4. Ensure browser supports Web Audio API (all modern browsers do)

### Leaderboard Not Updating

**Issue**: Scores not appearing on leaderboard

**Solutions**:
1. Ensure player has submitted their score
2. Check that player name is entered
3. Verify correct theme is selected (Matrix vs Lucky Cat)
4. Refresh the leaderboard page

### Payment Issues

**Issue**: Stripe payments failing

**Solutions**:
1. Verify you're in test mode (use test card 4242...)
2. Check Stripe keys are configured in Settings → Payment
3. Ensure webhook endpoint is configured in Stripe dashboard
4. Check payment history in Admin dashboard

### Guest Progress Lost

**Issue**: Player lost their progress

**Solutions**:
1. This is expected behavior for guest mode
2. Encourage players to create accounts
3. Progress is tied to session ID (cleared on logout/browser close)
4. No way to recover guest progress once lost

---

## Next Steps

### Recommended Enhancements

1. **Analytics Integration**:
   - Track user behavior
   - Monitor conversion rates
   - Analyze popular features

2. **Email Notifications**:
   - Welcome emails for new users
   - Purchase confirmations
   - Leaderboard position updates

3. **Additional Game Features**:
   - Daily rewards
   - Achievement system
   - Special events/limited-time bonuses
   - Power-ups and boosters

4. **Mobile Apps**:
   - Progressive Web App (PWA) support
   - Native iOS/Android apps
   - Push notifications

5. **Community Features**:
   - User profiles with avatars
   - Friend system
   - Chat functionality
   - Guilds/teams

### Getting Help

- **Manus Support**: https://help.manus.im
- **Freename Support**: https://freename.io/support
- **Stripe Documentation**: https://stripe.com/docs

---

## Summary Checklist

**Domain Setup:**
- [ ] Configure DNS records in Freename
- [ ] Add custom domain in Manus Settings → Domains
- [ ] Wait for DNS propagation
- [ ] Verify SSL certificate is issued
- [ ] Test website at www.kitchencattechnologies.net

**Publishing:**
- [x] Checkpoint created with all features
- [ ] Click "Publish" in Management UI
- [ ] Verify website is live
- [ ] Test all features in production

**Configuration:**
- [ ] Set up Stripe live keys (when ready for real payments)
- [ ] Create token packages in Management Panel
- [ ] Test payment flow
- [ ] Configure webhook endpoint

**Testing:**
- [ ] Test both game themes (Matrix & Lucky Cat)
- [ ] Verify sound effects work
- [ ] Test social sharing on multiple platforms
- [ ] Submit test scores to leaderboard
- [ ] Test guest mode and account creation
- [ ] Verify admin dashboard access

**Ongoing:**
- [ ] Monitor analytics in Admin dashboard
- [ ] Export data regularly for backups
- [ ] Review security logs
- [ ] Update token packages as needed
- [ ] Engage with leaderboard community

---

**Congratulations!** Your Matrix Token Clicker / Space Lucky Cat game is ready to launch! 🎉🚀

For any questions or issues, refer to the troubleshooting section or contact support.
