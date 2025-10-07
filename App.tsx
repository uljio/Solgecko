import React, { useState } from 'react';
import { ArbitrageOpportunity } from './types';
import { useArbitrageFinder } from './hooks/useArbitrageFinder';
import Header from './components/Header';
import Controls from './components/Controls';
import ArbitrageTable from './components/ArbitrageTable';
import RawDataViewer from './components/RawDataViewer';

const App: React.FC = () => {
  const [minProfit, setMinProfit] = useState<number>(1);
  const [minVolume, setMinVolume] = useState<number>(1000);
  const [refreshInterval, setRefreshInterval] = useState<number>(5);
  const [showRawData, setShowRawData] = useState<boolean>(false);

  const {
    opportunities,
    isPolling,
    isLoading,
    error,
    startPolling,
    stopPolling,
    rawApiData,
  } = useArbitrageFinder(minProfit, minVolume, refreshInterval);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
      <div className="container mx-auto p-4 md:p-8">
        <Header />
        <main className="mt-8">
          <Controls
            isPolling={isPolling}
            onStart={startPolling}
            onStop={stopPolling}
            minProfit={minProfit}
            setMinProfit={setMinProfit}
            minVolume={minVolume}
            setMinVolume={setMinVolume}
            refreshInterval={refreshInterval}
            setRefreshInterval={setRefreshInterval}
            showRawData={showRawData}
            setShowRawData={setShowRawData}
          />
          <ArbitrageTable
            opportunities={opportunities}
            isLoading={isLoading && opportunities.length === 0}
            isPolling={isPolling}
            error={error}
          />
          {showRawData && rawApiData && <RawDataViewer data={rawApiData} />}
        </main>
      </div>
    </div>
  );
};

export default App;