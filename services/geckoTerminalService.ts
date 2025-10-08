import { GeckoTerminalPoolResponse, Pool } from '../types';

const API_BASE_URL = 'https://api.geckoterminal.com/api/v2';
const DEFAULT_PAGE_SIZE = 100;

const fetchFromApi = async (path: string): Promise<GeckoTerminalPoolResponse> => {
  const url = `${API_BASE_URL}${path}`;
  const response = await fetch(url, {
    headers: {
      'Accept': 'application/json;version=20230302'
    }
  });

  if (!response.ok) {
    const errorBody = await response.text();
    // Don't throw for 429 (rate limit), as other requests might succeed.
    if (response.status === 429) {
      console.warn('Rate limit hit for path:', path);
      return { data: [], included: [] };
    }
    throw new Error(`API request failed for ${path} with status ${response.status}: ${errorBody}`);
  }
  return response.json();
};


/**
 * Fetches pools from multiple sources sequentially to get a wide and relevant dataset,
 * avoiding API rate limits.
 */
export const fetchComprehensivePools = async (): Promise<GeckoTerminalPoolResponse> => {
  try {
    const commonParams = 'include=dex,base_token,quote_token';
    const paths = [
      `/networks/solana/trending_pools?${commonParams}&page_size=20`,
      `/networks/solana/new_pools?${commonParams}&page_size=20`,
      `/networks/solana/pools?${commonParams}&page=1&page_size=${DEFAULT_PAGE_SIZE}`,
      `/networks/solana/pools?${commonParams}&page=2&page_size=${DEFAULT_PAGE_SIZE}`,
    ];

    const combinedData: Pool[] = [];
    const combinedIncluded = [];
    const seenPools = new Set<string>();
    const seenIncluded = new Set<string>();

    // Fetch sequentially to avoid rate limiting
    for (const path of paths) {
        const res = await fetchFromApi(path);
        
        if (res.data) {
            for (const pool of res.data) {
                if (!seenPools.has(pool.id)) {
                    combinedData.push(pool);
                    seenPools.add(pool.id);
                }
            }
        }
        if (res.included) {
            for (const item of res.included) {
                if (!seenIncluded.has(item.id)) {
                    combinedIncluded.push(item);
                    seenIncluded.add(item.id);
                }
            }
        }
    }
    
    return { data: combinedData, included: combinedIncluded };

  } catch (error) {
    console.error('Error fetching comprehensive data from GeckoTerminal:', error);
    throw error;
  }
};
