
import React from 'react';
import { ArbitrageOpportunity } from '../types.ts';
import Spinner from './Spinner.tsx';
import { DownloadIcon } from './icons/DownloadIcon.tsx';

interface ArbitrageTableProps {
  opportunities: ArbitrageOpportunity[];
  isLoading: boolean;
  isPolling: boolean;
  error: string | null;
}

const TableRow: React.FC<{ opportunity: ArbitrageOpportunity }> = ({ opportunity }) => {
  const jupiterBuyUrl = `https://jup.ag/swap/USDC-${opportunity.tokenSymbol}?inAmount=100`;
  const profitColor = opportunity.profitPercentage >= 5 ? 'text-green-400' : 'text-green-500';
  
  const formatTimestamp = (date: Date) => {
    return new Date(date.getTime() + 5.5 * 60 * 60 * 1000).toISOString().slice(11, 19);
  }

  return (
    <tr className="bg-gray-800 hover:bg-gray-700/50 transition-colors duration-200">
      <td className="p-4 font-medium text-gray-100 whitespace-nowrap">
        {opportunity.tokenSymbol}
      </td>
      <td className="p-4 whitespace-nowrap capitalize text-cyan-400">{opportunity.buyDex}</td>
      <td className="p-4 whitespace-nowrap capitalize text-purple-400">{opportunity.sellDex}</td>
      <td className="p-4 font-mono text-red-400 whitespace-nowrap">
        ${opportunity.buyPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 8 })}
      </td>
      <td className="p-4 font-mono text-green-400 whitespace-nowrap">
        ${opportunity.sellPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 8 })}
      </td>
      <td className={`p-4 font-bold font-mono ${profitColor} whitespace-nowrap`}>
        {opportunity.profitPercentage.toFixed(2)}%
      </td>
       <td className={`p-4 font-bold font-mono ${profitColor} whitespace-nowrap`}>
        ${opportunity.profitUsd.toFixed(2)}
      </td>
      <td className="p-4 font-mono text-gray-400 whitespace-nowrap">
        ${opportunity.opportunityVolumeUsd.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
      </td>
      <td className="p-4 text-gray-400 text-sm whitespace-nowrap font-mono">{formatTimestamp(opportunity.discoveredAt)} (IST)</td>
      <td className="p-4 text-center">
        <a 
          href={jupiterBuyUrl} 
          target="_blank" 
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-3 rounded-md text-sm transition-transform transform hover:scale-105"
        >
          Trade
        </a>
      </td>
    </tr>
  );
};

const ArbitrageTable: React.FC<ArbitrageTableProps> = ({ opportunities, isLoading, isPolling, error }) => {
    
    const exportToTxt = () => {
        const headers = ['Asset', 'Buy DEX', 'Sell DEX', 'Buy Price', 'Sell Price', 'Profit (%)', 'Profit (USD)', 'Opportunity Volume (USD)', 'Discovered At (ISO)'];
        const rows = opportunities.map(op => [
            op.tokenSymbol,
            op.buyDex,
            op.sellDex,
            op.buyPrice,
            op.sellPrice,
            op.profitPercentage.toFixed(4),
            op.profitUsd.toFixed(2),
            op.opportunityVolumeUsd,
            op.discoveredAt.toISOString()
        ]);

        const txtContent = [headers.join('\t'), ...rows.map(row => row.join('\t'))].join('\n');

        const blob = new Blob([txtContent], { type: 'text/plain;charset=utf-8,' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `solana-arbitrage-${new Date().toISOString()}.txt`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const renderContent = () => {
        if (isLoading && opportunities.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                    <Spinner />
                    <p className="mt-4 text-lg">Searching for opportunities...</p>
                </div>
            );
        }
        if (error) {
            return (
                <div className="flex items-center justify-center h-64 text-red-400 bg-red-900/20 rounded-lg p-4">
                    <p className="text-lg text-center">Error: {error}</p>
                </div>
            );
        }
        if (opportunities.length === 0) {
            return (
                <div className="flex items-center justify-center h-64 text-gray-500">
                    <p className="text-lg">{isPolling ? "No arbitrage opportunities found meeting your criteria. Still searching..." : "Start the scanner to find opportunities."}</p>
                </div>
            );
        }
        return (
            <div className="overflow-x-auto">
                <table className="min-w-full text-sm text-left">
                    <thead className="text-xs text-gray-400 uppercase bg-gray-900/50">
                        <tr>
                            <th scope="col" className="p-4">Asset</th>
                            <th scope="col" className="p-4">Buy From (DEX)</th>
                            <th scope="col" className="p-4">Sell To (DEX)</th>
                            <th scope="col" className="p-4">Buy Price</th>
                            <th scope="col" className="p-4">Sell Price</th>
                            <th scope="col" className="p-4">Profit %</th>
                            <th scope="col" className="p-4">Profit (USD)</th>
                            <th scope="col" className="p-4">Opp. Volume (USD)</th>
                            <th scope="col" className="p-4">Discovered At</th>
                            <th scope="col" className="p-4 text-center">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700/50">
                        {opportunities.map(opp => <TableRow key={opp.id} opportunity={opp} />)}
                    </tbody>
                </table>
            </div>
        );
    }

  return (
    <div className="mt-8 bg-gray-800/50 backdrop-blur-sm rounded-lg shadow-lg overflow-hidden">
        <div className="p-4 flex justify-between items-center border-b border-gray-700">
            <h2 className="text-xl font-semibold text-white">Discovered Opportunities ({opportunities.length})</h2>
            {opportunities.length > 0 && (
                <button 
                    onClick={exportToTxt}
                    className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 text-gray-200 font-semibold py-2 px-4 rounded-md text-sm transition"
                    title="Export to TXT"
                >
                    <DownloadIcon />
                    Download TXT
                </button>
            )}
        </div>
        {renderContent()}
    </div>
  );
};

export default ArbitrageTable;