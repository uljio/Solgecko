import { useState, useRef, useCallback, useEffect } from 'react';
// FIX: Corrected casing for the import path to 'geckoterminalService.ts' to resolve module ambiguity.
import { fetchComprehensivePools } from '../services/geckoterminalService.ts';
import { ArbitrageOpportunity, GeckoTerminalPoolResponse, Pool, IncludedItem } from '../types.ts';
import { getTokenPairIdentifier } from '../utils/pools.ts';
import { FinderOptions } from '../App.tsx';

export const useArbitrageFinder = () => {
  const [opportunities, setOpportunities] = useState<ArbitrageOpportunity[]>([]);
  const [apiData, setApiData] = useState<GeckoTerminalPoolResponse>({ data: [], included: [] });
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isPolling, setIsPolling] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const pollingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  
  // This ref is no longer used for strict filtering but could be repurposed later if needed.
  // We keep it to demonstrate the removal of the old logic.
  const knownOpportunitiesRef = useRef<Set<string>>(new Set());

  const stopFinding = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
    setIsPolling(false);
    setIsLoading(false);
  }, []);

  const findOpportunitiesInPools = useCallback((poolResponse: GeckoTerminalPoolResponse, options: FinderOptions) => {
    const { data: pools, included } = poolResponse;

    const tokenMap = new Map<string, IncludedItem>(included.filter(i => i.type === 'token').map(i => [i.id, i]));
    const dexMap = new Map<string, string>(included.filter(i => i.type === 'dex').map(i => [i.id, i.attributes.name || i.id]));

    // 1. Build a map of tokens to their listings on various DEXs
    const listingsByToken = new Map<string, { dex: string; price: number; volume: number }[]>();

    for (const pool of pools) {
        // Basic validation
        if (!pool.attributes.base_token_price_usd || !pool.attributes.quote_token_price_usd || !pool.relationships?.dex?.data?.id) {
            continue;
        }

        const dexName = dexMap.get(pool.relationships.dex.data.id);
        if (!dexName) continue;

        const volume = parseFloat(pool.attributes.volume_usd.h24);
        if (isNaN(volume)) continue;
        
        // Add base token listing
        const baseTokenId = pool.relationships.base_token.data.id;
        const basePrice = parseFloat(pool.attributes.base_token_price_usd);
        if (baseTokenId && !isNaN(basePrice) && basePrice > 0) {
            if (!listingsByToken.has(baseTokenId)) listingsByToken.set(baseTokenId, []);
            listingsByToken.get(baseTokenId)!.push({ dex: dexName, price: basePrice, volume });
        }

        // Add quote token listing
        const quoteTokenId = pool.relationships.quote_token.data.id;
        const quotePrice = parseFloat(pool.attributes.quote_token_price_usd);
         if (quoteTokenId && !isNaN(quotePrice) && quotePrice > 0) {
            if (!listingsByToken.has(quoteTokenId)) listingsByToken.set(quoteTokenId, []);
            listingsByToken.get(quoteTokenId)!.push({ dex: dexName, price: quotePrice, volume });
        }
    }

    // 2. Find arbitrage opportunities from the listings map
    const newOpportunities: ArbitrageOpportunity[] = [];
    const discoveryTime = new Date();

    for (const [tokenId, listings] of listingsByToken.entries()) {
        if (listings.length < 2) continue;

        // Compare every listing with every other listing for the same token
        for (let i = 0; i < listings.length; i++) {
            for (let j = i + 1; j < listings.length; j++) {
                const listingA = listings[i];
                const listingB = listings[j];

                // Don't compare a DEX with itself
                if (listingA.dex === listingB.dex) continue;

                const priceA = listingA.price;
                const priceB = listingB.price;

                let buyPrice, sellPrice, buyDex, sellDex;
                if (priceA < priceB) {
                    buyPrice = priceA; sellPrice = priceB; buyDex = listingA.dex; sellDex = listingB.dex;
                } else {
                    buyPrice = priceB; sellPrice = priceA; buyDex = listingB.dex; sellDex = listingA.dex;
                }
                
                const profitPercentage = ((sellPrice - buyPrice) / buyPrice) * 100;
                const opportunityVolume = Math.min(listingA.volume, listingB.volume);
                const profitUsd = options.minVolumeUsd * (profitPercentage / 100);

                if (
                    profitPercentage >= options.minProfitPercentage &&
                    profitPercentage <= options.maxProfitPercentage &&
                    opportunityVolume >= options.minVolumeUsd
                ) {
                    const tokenInfo = tokenMap.get(tokenId);
                    const tokenSymbol = tokenInfo?.attributes.symbol || tokenId.substring(0, 10);
                    
                    // Create a unique ID using the timestamp to ensure React can render each new entry, even if it's the same pair.
                    const opportunityId = `${tokenSymbol}-${buyDex}-${sellDex}-${discoveryTime.getTime()}-${Math.random()}`;
            
                    newOpportunities.push({
                        id: opportunityId,
                        tokenSymbol: tokenSymbol,
                        buyDex,
                        sellDex,
                        buyPrice,
                        sellPrice,
                        profitPercentage,
                        profitUsd,
                        opportunityVolumeUsd: opportunityVolume,
                        discoveredAt: discoveryTime,
                    });
                }
            }
        }
    }
    
    // Filter based on excludeSol option
    const filteredOpportunities = options.excludeSol
        ? newOpportunities.filter(op => !op.tokenSymbol.toUpperCase().includes('SOL'))
        : newOpportunities;
        
    // Sort by profit percentage descending
    const sortedOpportunities = filteredOpportunities.sort((a, b) => b.profitPercentage - a.profitPercentage);

    setOpportunities(prev => [...sortedOpportunities, ...prev]);

  }, []);


  const startFinding = useCallback(async (options: FinderOptions) => {
    stopFinding(); // Stop any existing polling
    setIsLoading(true);
    setIsPolling(true);
    setError(null);
    setOpportunities([]); // Clear old opportunities

    const performFetch = async () => {
      try {
        const data = await fetchComprehensivePools();
        setApiData(data);
        findOpportunitiesInPools(data, options);
      } catch (e: any) {
        console.error(e);
        setError(e.message || 'An unknown error occurred while fetching data.');
        stopFinding();
      } finally {
        setIsLoading(false);
      }
    };

    performFetch(); // Initial fetch
    
    const intervalInMs = Math.max(Number(options.refreshInterval) * 1000, 5000); // Minimum 5 seconds
    pollingIntervalRef.current = setInterval(performFetch, intervalInMs);
    
  }, [stopFinding, findOpportunitiesInPools]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopFinding();
    };
  }, [stopFinding]);

  return { opportunities, apiData, isLoading, isPolling, error, startFinding, stopFinding };
};
