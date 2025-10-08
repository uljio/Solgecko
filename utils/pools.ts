
import { Pool } from '../types.ts';

/**
 * Creates a consistent, sorted identifier for a token pair from a pool.
 * Example: (SOL, USDC) and (USDC, SOL) both become "sol-token-id_usdc-token-id".
 * @param pool The pool object from the GeckoTerminal API.
 * @returns A unique string identifier for the token pair, or null if data is missing.
 */
export const getTokenPairIdentifier = (pool: Pool): string | null => {
  const baseTokenId = pool.relationships?.base_token?.data?.id;
  const quoteTokenId = pool.relationships?.quote_token?.data?.id;

  if (!baseTokenId || !quoteTokenId) {
    return null;
  }
  
  // Sort to ensure the identifier is the same regardless of base/quote order
  const tokens = [baseTokenId, quoteTokenId].sort();
  return tokens.join('_');
};