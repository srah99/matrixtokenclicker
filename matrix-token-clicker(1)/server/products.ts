/**
 * Stripe Products Configuration
 * Define token packages available for purchase
 */

export interface TokenPackage {
  id: string;
  name: string;
  description: string;
  tokens: number;
  priceUSD: number;
  stripePriceId?: string; // Will be set in Stripe dashboard
}

export const TOKEN_PACKAGES: TokenPackage[] = [
  {
    id: 'tokens_1000',
    name: '1,000 Matrix Tokens',
    description: 'Starter token package',
    tokens: 1000,
    priceUSD: 1.99,
  },
  {
    id: 'tokens_5000',
    name: '5,000 Matrix Tokens',
    description: 'Popular token package with 10% bonus',
    tokens: 5500, // 10% bonus
    priceUSD: 8.99,
  },
  {
    id: 'tokens_10000',
    name: '10,000 Matrix Tokens',
    description: 'Best value with 20% bonus',
    tokens: 12000, // 20% bonus
    priceUSD: 15.99,
  },
];

export function getPackageById(id: string): TokenPackage | undefined {
  return TOKEN_PACKAGES.find(pkg => pkg.id === id);
}
