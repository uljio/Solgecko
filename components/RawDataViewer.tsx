
import React, { useMemo } from 'react';
import { GeckoTerminalPoolResponse, Pool } from '../types.ts';
import { getTokenPairIdentifier } from '../utils/pools.ts';

interface RawDataViewerProps {
    data: GeckoTerminalPoolResponse;
}

const formatDexName = (name: string) => name.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

const PairComparison: React.FC<{ pairName: string, pools: Pool[] }> = ({ pairName, pools }) => {
    // Sort pools by price to easily see the difference
    const sortedPools = [...pools].sort((a, b) => parseFloat(a.attributes.base_token_price_usd) - parseFloat(b.attributes.base_token_price_usd));

    return (
        <details className="bg-gray-800/60 rounded-lg mb-4" open>
            <summary className="font-semibold text-lg text-gray-200 p-4 cursor-pointer hover:bg-gray-700/50 rounded-t-lg">
                {pairName}
            </summary>
            <div className="p-4 border-t border-gray-700">
                 <div className="overflow-x-auto">
                    <table className="min-w-full text-left table-auto">
                        <thead className="text-xs text-gray-400 uppercase tracking-wider">
                            <tr>
                                <th className="p-2">DEX</th>
                                <th className="p-2">Price (USD)</th>
                                <th className="p-2">Volume (24h)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700/50">
                            {sortedPools.map(pool => {
                                const price = parseFloat(pool.attributes.base_token_price_usd);
                                const volume = parseFloat(pool.attributes.volume_usd.h24);
                                return (
                                    <tr key={pool.id}>
                                        <td className="p-2 font-medium text-cyan-400">{formatDexName(pool.relationships.dex.data.id)}</td>
                                        <td className="p-2 font-mono text-gray-300">${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 8 })}</td>
                                        <td className="p-2 font-mono text-gray-400">${volume.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                 </div>
            </div>
        </details>
    )
}


const RawDataViewer: React.FC<RawDataViewerProps> = ({ data }) => {
    const poolsByPair = useMemo(() => {
        // The value will now be an object holding pools and a representative name.
        const grouped = new Map<string, { name: string; pools: Pool[] }>();
        if (!data || !data.data) return grouped;

        for (const pool of data.data) {
            // Only include pools with enough data to be comparable
            if (!pool.attributes.base_token_price_usd || !pool.relationships?.dex?.data?.id) {
                continue;
            }
            
            const identifier = getTokenPairIdentifier(pool);
            if (!identifier) continue;

            if (!grouped.has(identifier)) {
                 // When creating a new group, use the identifier as the key and store the first seen name.
                grouped.set(identifier, { name: pool.attributes.name, pools: [] });
            }
             // Push the pool into the correct group using the identifier.
            grouped.get(identifier)!.pools.push(pool);
        }

        // Filter out pairs that only appear on one DEX as they aren't comparable
        for (const [key, group] of grouped.entries()) {
            if (group.pools.length < 2) {
                grouped.delete(key);
            }
        }
        
        return grouped;

    }, [data]);

    // We get the values from the map, which are { name, pools } objects.
    const pairGroups = Array.from(poolsByPair.values());

    return (
        <div className="mt-8 bg-gray-900/80 border border-gray-700 rounded-lg p-4">
            <h3 className="text-xl font-semibold text-gray-300 mb-4">Structured API Data (Comparable Pairs)</h3>
            {pairGroups.length > 0 ? (
                pairGroups.map(({ name, pools }) => (
                    <PairComparison key={name} pairName={name} pools={pools} />
                ))
            ) : (
                <p className="text-gray-500 text-center py-8">No comparable pairs with multiple DEX listings found in the current data set.</p>
            )}
        </div>
    );
};

export default RawDataViewer;