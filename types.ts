export interface ArbitrageOpportunity {
  id: string;
  tokenSymbol: string;
  buyDex: string;
  sellDex: string;
  buyPrice: number;
  sellPrice: number;
  profitPercentage: number;
  profitUsd: number;
  opportunityVolumeUsd: number;
  discoveredAt: Date;
}

// Types based on GeckoTerminal API response structure
interface ResourceIdentifier {
  id: string;
  type: string;
}

interface DexRelationship {
  data: ResourceIdentifier;
}

interface TokenRelationship {
  data: ResourceIdentifier;
}

interface Relationships {
  base_token: TokenRelationship;
  quote_token: TokenRelationship;
  dex: DexRelationship;
}

interface PoolAttributes {
  name: string;
  base_token_price_usd: string;
  quote_token_price_usd: string;
  volume_usd: {
    h24: string;
  };
}

export interface Pool {
  id: string;
  type: 'pool';
  attributes: PoolAttributes;
  relationships: Relationships;
}

export interface IncludedItem {
    id: string;
    type: 'dex' | 'token';
    attributes: {
        name?: string;
        symbol?: string;
    };
}


export interface GeckoTerminalPoolResponse {
  data: Pool[];
  included: IncludedItem[];
}