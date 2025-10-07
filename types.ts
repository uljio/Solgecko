// Based on GeckoTerminal API documentation and app needs.

export interface ArbitrageOpportunity {
  id: string; // unique identifier for the opportunity
  tokenSymbol: string; // The symbol of the token being arbitraged (e.g., 'SOL')
  buyDex: string;
  sellDex: string;
  buyPrice: number;
  sellPrice: number;
  profitPercentage: number;
  opportunityVolumeUsd: number; // The estimated volume for this specific opportunity
  discoveredAt: Date; // When the opportunity was found by the scanner
}


// GeckoTerminal API Response Types
export interface GeckoTerminalPoolResponse {
  data: Pool[];
  included?: (Dex | Token)[];
}

export interface Pool {
  id: string;
  type: 'pool';
  attributes: {
    name: string;
    base_token_price_usd: string;
    quote_token_price_usd: string;
    volume_usd: {
      h24: string;
    };
    pool_created_at: string;
    transactions: {
        h24: {
            buys: number;
            sells: number;
        }
    };
  };
  relationships: {
    base_token: { data: { id: string; type: 'token' } };
    quote_token: { data: { id: string; type: 'token' } };
    dex: { data: { id: string; type: 'dex' } };
  };
}

export interface Dex {
  id: string;
  type: 'dex';
  attributes: {
    name: string;
  };
}

export interface Token {
  id: string;
  type: 'token';
  attributes: {
    name: string;
    symbol: string;
  };
}
