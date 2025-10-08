
import React, { useState } from 'react';
import Header from './components/Header.tsx';
import Controls from './components/Controls.tsx';
import ArbitrageTable from './components/ArbitrageTable.tsx';
import RawDataViewer from './components/RawDataViewer.tsx';
import { useArbitrageFinder } from './hooks/useArbitrageFinder.ts';
import { ChevronDownIcon } from './components/icons/ChevronDownIcon.tsx';
import { ChevronUpIcon } from './components/icons/ChevronUpIcon.tsx';
import InstallationGuide from './components/InstallationGuide.tsx';

export interface FinderOptions {
  minProfitPercentage: number;
  maxProfitPercentage: number;
  minVolumeUsd: number;
  refreshInterval: number;
  excludeSol: boolean;
}

const App: React.FC = () => {
  const [options, setOptions] = useState<FinderOptions>({
    minProfitPercentage: 1,
    maxProfitPercentage: 1500,
    minVolumeUsd: 10,
    refreshInterval: 65,
    excludeSol: false,
  });

  const {
    opportunities,
    apiData,
    isLoading,
    isPolling,
    error,
    startFinding,
    stopFinding,
  } = useArbitrageFinder();

  const [showRawData, setShowRawData] = useState(false);
  
  const handleStart = () => {
    startFinding(options);
  }

  return (
    <div className="bg-gray-900 text-white min-h-screen font-sans">
      <main className="container mx-auto px-4 py-8 md:py-12">
        <Header />
        <Controls 
          isPolling={isPolling} 
          onStart={handleStart} 
          onStop={stopFinding}
          options={options}
          setOptions={setOptions}
        />
        <InstallationGuide />
        <ArbitrageTable opportunities={opportunities} isLoading={isLoading} isPolling={isPolling} error={error} />
        
        <div className="mt-8 text-center">
          <button 
            onClick={() => setShowRawData(!showRawData)}
            className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition"
          >
            {showRawData ? 'Hide Raw API Data' : 'Show Raw API Data'}
            {showRawData ? <ChevronUpIcon /> : <ChevronDownIcon />}
          </button>
        </div>
        
        {showRawData && apiData.data.length > 0 && <RawDataViewer data={apiData} />}

      </main>
      <footer className="text-center py-6 text-gray-500 text-sm">
        <p>Data provided by GeckoTerminal. Not financial advice. Use at your own risk.</p>
      </footer>
    </div>
  );
};

export default App;