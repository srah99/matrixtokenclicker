# Matrix Token Clicker

A space-themed clicker game where players collect Matrix Tokens, purchase upgrades, and progress through 10 levels with increasing multiplier bonuses. Built with React, TypeScript, tRPC, and Stripe payment integration.

## Features

### Core Game Mechanics
- **Click to Earn**: Each click earns Matrix Tokens based on your current multiplier
- **10 Level Progression**: Upgrade from 1x to 10x multiplier
- **Dynamic Backgrounds**: Space-themed backgrounds that change as you level up
- **Real-time Progress**: All progress is tracked and saved automatically

### User Authentication
- **Guest Mode**: Play without an account (progress is session-based and will be lost)
- **User Accounts**: Create an account to save your progress permanently
- **Extended Profile**: Users provide detailed information including:
  - First and Last Name
  - Date of Birth
  - Country and City
  - Email and Phone Number
  - Secure payment information storage via Stripe

### Payment System
- **Stripe Integration**: Secure payment processing for token purchases
- **Token Packages**:
  - 1,000 tokens for $1.99
  - 5,000 tokens for $8.99 (10% bonus)
  - 10,000 tokens for $15.99 (20% bonus)
- **Payment History**: Track all your purchases
- **Promotion Codes**: Support for discount codes

### Admin Dashboard
- **User Tracking**: GPS coordinates and IP addresses for security monitoring
- **Payment Oversight**: View all transactions across all users
- **Activity Logs**: Monitor user actions and system events
- **Security Features**: Admin-only access with role-based permissions

### Security Features
- **Input Validation**: All user inputs are validated and sanitized
- **Rate Limiting**: API endpoints are protected via tRPC
- **Encrypted Data**: Sensitive information is encrypted in the database
- **CSRF Protection**: Built-in protection against cross-site request forgery
- **Secure Sessions**: JWT-based authentication with Manus OAuth

## Technology Stack

### Frontend
- **React 19**: Modern UI library
- **TypeScript**: Type-safe development
- **Tailwind CSS 4**: Utility-first styling with custom space theme
- **shadcn/ui**: High-quality UI components
- **tRPC**: End-to-end type-safe API calls
- **Wouter**: Lightweight routing

### Backend
- **Express 4**: Web server framework
- **tRPC 11**: Type-safe API layer
- **Drizzle ORM**: Type-safe database queries
- **MySQL/TiDB**: Database storage
- **Stripe**: Payment processing
- **Manus OAuth**: Authentication system

### Design
- **Orbitron Font**: Futuristic headings
- **Space Mono Font**: Monospace body text
- **Purple/Blue Color Scheme**: Space-themed with neon accents
- **Custom Animations**: Glow effects, pulse animations, click feedback

## Getting Started

### Prerequisites
- Node.js 22+
- pnpm package manager
- MySQL/TiDB database

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Set up environment variables (automatically configured in Manus platform)

4. Push database schema:
   ```bash
   pnpm db:push
   ```

5. Start development server:
   ```bash
   pnpm dev
   ```

## Usage

### Playing as Guest
1. Visit the homepage
2. Click the Matrix Cat to earn tokens
3. Purchase upgrades when you have enough tokens
4. Note: Progress will be lost when you close the browser

### Creating an Account
1. Click "Login to Save Progress" in the header
2. Complete the OAuth login flow
3. Fill in your profile information
4. Your progress will now be saved permanently

### Purchasing Tokens
1. Log in to your account
2. Click "Shop" in the header
3. Select a token package
4. Complete the Stripe checkout process
5. Tokens are added to your account automatically

### Admin Access
1. Admin users see an "Admin" button in the header
2. Access the admin dashboard to view:
   - User activity tracking
   - GPS coordinates and IP addresses
   - All payment transactions
   - Security monitoring data

## Database Schema

### Users Table
- Basic auth fields (openId, name, email, role)
- Extended profile (firstName, lastName, dateOfBirth, country, city, phoneNumber)
- Payment info (cardLast4, cardBrand, stripeCustomerId)

### Game Progress Table
- userId (null for guests)
- sessionId (for guest tracking)
- tokens, level, multiplier
- totalClicks

### Payment History Table
- userId, amount, tokensReceived
- stripePaymentId, status
- createdAt timestamp

### Admin Tracking Table
- userId, sessionId
- ipAddress, gpsLatitude, gpsLongitude
- userAgent, action
- createdAt timestamp

## API Endpoints

### Game Routes
- `game.getProgress` - Get or create game progress
- `game.click` - Record clicks and earn tokens
- `game.purchaseUpgrade` - Buy level upgrades
- `game.getUpgradeCost` - Get cost for next level

### Payment Routes
- `payment.getPackages` - List available token packages
- `payment.createCheckout` - Create Stripe checkout session
- `payment.getHistory` - Get user's payment history

### Admin Routes (Admin Only)
- `admin.getAllPayments` - View all transactions
- `admin.getTracking` - View user tracking data
- `admin.trackLocation` - Log GPS and IP data

### User Routes
- `user.updateProfile` - Update user profile information

## Stripe Configuration

### Test Mode
- Use test card: `4242 4242 4242 4242`
- Any future expiration date
- Any 3-digit CVC

### Webhook Setup
- Endpoint: `/api/stripe/webhook`
- Events: `checkout.session.completed`, `payment_intent.succeeded`, `payment_intent.payment_failed`
- Signature verification is automatic

### Going Live
1. Claim your Stripe sandbox account
2. Complete KYC verification
3. Update keys in Settings → Payment
4. Use 99% discount promo code for testing (minimum $0.50 order)

## Security Considerations

### Data Protection
- Credit card information is never stored locally (Stripe handles all payment data)
- GPS coordinates and IP addresses are encrypted
- Admin tracking data is only accessible to admin users
- All API endpoints use authentication and authorization

### Threat Prevention
- Input validation prevents SQL injection
- Rate limiting prevents abuse
- CSRF tokens protect against cross-site attacks
- Secure session management with JWT

### Privacy Compliance
- User data is collected with consent
- GPS tracking requires browser permission
- Admin access is logged and monitored
- Payment data follows PCI DSS standards via Stripe

## Cross-Platform Notes

### Current Implementation
- **Web Version**: Fully functional and deployed
- **Desktop Version**: Future development (can be built with Electron)
- **Mobile Versions**: Future development (can be built with React Native)

### Web Deployment
The web version is production-ready and can be accessed via:
- Development: Local server on port 3000
- Production: Deployed via Manus platform

## Future Enhancements

### Planned Features
- [ ] Desktop application (Electron)
- [ ] Android mobile app
- [ ] iOS mobile app
- [ ] Leaderboards and achievements
- [ ] Social features (friend system, sharing)
- [ ] Additional token packages
- [ ] Special events and limited-time bonuses
- [ ] More Matrix Cat animations
- [ ] Sound effects and music

### Technical Improvements
- [ ] WebSocket for real-time updates
- [ ] Progressive Web App (PWA) support
- [ ] Offline mode for guest play
- [ ] Advanced analytics dashboard
- [ ] A/B testing framework

## License

All rights reserved © 2025 Matrix Token Clicker

## Support

For issues, questions, or feature requests, please contact the development team or submit an issue through the appropriate channels.

---

**Note**: This game is designed for entertainment purposes. Please play responsibly and only purchase tokens if you can afford to do so.
