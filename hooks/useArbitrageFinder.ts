import { useState, useRef, useCallback, useEffect } from 'react';
import { ArbitrageOpportunity, GeckoTerminalPoolResponse, Pool, Token } from '../types';
// Fix: Correct import casing to resolve module ambiguity on case-insensitive file systems.
import { fetchComprehensivePools } from '../services/geckoTerminalService';
import { getTokenPairIdentifier } from '../utils/pools';

const findToken = (included: any[] | undefined, tokenId: string): Token | undefined => {
    if (!included) return undefined;
    return included.find(inc => inc.type === 'token' && inc.id === tokenId) as Token | undefined;
}

const findArbitrageOpportunities = (
  apiResponse: GeckoTerminalPoolResponse,
  minProfit: number,
  minVolume: number
): ArbitrageOpportunity[] => {
  if (!apiResponse || !apiResponse.data) return [];

  const pools = apiResponse.data;
  const opportunities: ArbitrageOpportunity[] = [];

  const poolsByPair = new Map<string, Pool[]>();
  pools.forEach(pool => {
    const hasPrices = pool.attributes.base_token_price_usd && pool.attributes.quote_token_price_usd;
    if (hasPrices) {
        const identifier = getTokenPairIdentifier(pool);
        if (identifier) {
            if (!poolsByPair.has(identifier)) {
                poolsByPair.set(identifier, []);
            }
            poolsByPair.get(identifier)!.push(pool);
        }
    }
  });

  const checkAndCreateOpportunity = (
      tokenSymbol: string,
      priceA: number,
      priceB: number,
      poolA: Pool,
      poolB: Pool
  ) => {
      if (priceA <= 0 || priceB <= 0) return;

      const buyPrice = Math.min(priceA, priceB);
      const sellPrice = Math.max(priceA, priceB);

      const profitPercentage = ((sellPrice - buyPrice) / buyPrice) * 100;
      const opportunityVolumeUsd = Math.min(
          parseFloat(poolA.attributes.volume_usd.h24),
          parseFloat(poolB.attributes.volume_usd.h24)
      );

      if (profitPercentage >= minProfit && opportunityVolumeUsd >= minVolume) {
          const buyPool = priceA < priceB ? poolA : poolB;
          const sellPool = priceA < priceB ? poolB : poolA;
          
          opportunities.push({
              id: `${tokenSymbol}-${buyPool.id}-${sellPool.id}`,
              tokenSymbol,
              buyDex: buyPool.relationships.dex.data.id.replace(/-/g, ' '),
              sellDex: sellPool.relationships.dex.data.id.replace(/-/g, ' '),
              buyPrice,
              sellPrice,
              profitPercentage,
              opportunityVolumeUsd,
              discoveredAt: new Date(),
          });
      }
  }

  poolsByPair.forEach((groupedPools) => {
    if (groupedPools.length < 2) return;

    for (let i = 0; i < groupedPools.length; i++) {
        for (let j = i + 1; j < groupedPools.length; j++) {
            const poolA = groupedPools[i];
            const poolB = groupedPools[j];

            const baseToken = findToken(apiResponse.included, poolA.relationships.base_token.data.id);
            const quoteToken = findToken(apiResponse.included, poolA.relationships.quote_token.data.id);

            if (!baseToken || !quoteToken) continue;

            // Opportunity on Base Token
            checkAndCreateOpportunity(
                baseToken.attributes.symbol,
                parseFloat(poolA.attributes.base_token_price_usd),
                parseFloat(poolB.attributes.base_token_price_usd),
                poolA,
                poolB
            );

            // Opportunity on Quote Token
            checkAndCreateOpportunity(
                quoteToken.attributes.symbol,
                parseFloat(poolA.attributes.quote_token_price_usd),
                parseFloat(poolB.attributes.quote_token_price_usd),
                poolA,
                poolB
            );
        }
    }
  });

  return opportunities.sort((a, b) => b.profitPercentage - a.profitPercentage);
};


export const useArbitrageFinder = (
  minProfit: number,
  minVolume: number,
  refreshInterval: number
) => {
  const [opportunities, setOpportunities] = useState<ArbitrageOpportunity[]>([]);
  const [rawApiData, setRawApiData] = useState<GeckoTerminalPoolResponse | null>(null);
  const [isPolling, setIsPolling] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Fix: Use 'number' for setInterval return type in a browser environment instead of Node-specific 'NodeJS.Timeout'.
  const pollingRef = useRef<number | null>(null);

  const fetchData = useCallback(async () => {
    if (isLoading) return; 
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchComprehensivePools();
      setRawApiData(data);
      const newOpportunities = findArbitrageOpportunities(data, minProfit, minVolume);
      
      setOpportunities(prevOps => {
          const existingIds = new Set(prevOps.map(op => op.id));
          const uniqueNewOps = newOpportunities.filter(op => !existingIds.has(op.id));
          if (uniqueNewOps.length === 0) return prevOps;
          const combined = [...prevOps, ...uniqueNewOps];
          return combined.sort((a, b) => b.profitPercentage - a.profitPercentage);
      });

    } catch (err: any) {
      setError(err.message || 'Failed to fetch data.');
    } finally {
      setIsLoading(false);
    }
  }, [minProfit, minVolume, isLoading]);

  const startPolling = useCallback(() => {
    if (isPolling) return;
    
    fetchData(); 
    const intervalId = setInterval(fetchData, refreshInterval * 1000);
    pollingRef.current = intervalId;
    setIsPolling(true);
  }, [fetchData, refreshInterval, isPolling]);

  const stopPolling = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
    setIsPolling(false);
  }, []);

  useEffect(() => {
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, []);

  return {
    opportunities,
    isPolling,
    isLoading,
    error,
    startPolling,
    stopPolling,
    rawApiData,
  };
};