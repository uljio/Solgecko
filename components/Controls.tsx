import React from 'react';
import { PlayIcon } from './icons/PlayIcon';
import { StopIcon } from './icons/StopIcon';
import { ChevronUpIcon } from './icons/ChevronUpIcon';
import { ChevronDownIcon } from './icons/ChevronDownIcon';

interface ControlsProps {
  isPolling: boolean;
  onStart: () => void;
  onStop: () => void;
  minProfit: number;
  setMinProfit: (value: number) => void;
  minVolume: number;
  setMinVolume: (value: number) => void;
  refreshInterval: number;
  setRefreshInterval: (value: number) => void;
  showRawData: boolean;
  setShowRawData: (value: boolean) => void;
}

const NumberInputWithSteppers: React.FC<{
    id: string;
    label: string;
    value: number;
    onChange: (value: number) => void;
    step: number;
    min?: number;
    placeholder: string;
    disabled: boolean;
    precision?: number;
}> = ({ id, label, value, onChange, step, min = 0, placeholder, disabled, precision = 2 }) => {

    const handleStep = (delta: number) => {
        const newValue = parseFloat((value + delta).toFixed(precision));
        onChange(Math.max(min, newValue));
    }

    return (
        <div>
            <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">
                {label}
            </label>
            <div className="relative">
                <input
                    id={id}
                    type="number"
                    value={value}
                    onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
                    className="w-36 bg-gray-900 border border-gray-700 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-green-500 focus:border-green-500 transition pr-8"
                    placeholder={placeholder}
                    min={min}
                    step={step}
                    disabled={disabled}
                />
                <div className="absolute inset-y-0 right-0 flex flex-col items-center justify-center w-8">
                    <button onClick={() => handleStep(step)} disabled={disabled} className="h-1/2 text-gray-400 hover:text-white disabled:text-gray-600">
                        <ChevronUpIcon />
                    </button>
                    <button onClick={() => handleStep(-step)} disabled={disabled} className="h-1/2 text-gray-400 hover:text-white disabled:text-gray-600">
                        <ChevronDownIcon />
                    </button>
                </div>
            </div>
        </div>
    );
};


const Controls: React.FC<ControlsProps> = ({
  isPolling,
  onStart,
  onStop,
  minProfit,
  setMinProfit,
  minVolume,
  setMinVolume,
  refreshInterval,
  setRefreshInterval,
  showRawData,
  setShowRawData,
}) => {
  const isIntervalLow = refreshInterval > 0 && refreshInterval < 3;

  return (
    <div className="bg-gray-800/50 backdrop-blur-sm p-4 rounded-lg shadow-lg">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-center gap-4 flex-wrap">
                {/* Profit Filter */}
                <NumberInputWithSteppers
                    id="minProfit"
                    label="Min Profit (%)"
                    value={minProfit}
                    onChange={setMinProfit}
                    step={0.1}
                    min={0}
                    precision={2}
                    placeholder="e.g., 1.5"
                    disabled={isPolling}
                />

                {/* Volume Filter */}
                 <NumberInputWithSteppers
                    id="minVolume"
                    label="Min Volume (USD)"
                    value={minVolume}
                    onChange={setMinVolume}
                    step={100}
                    min={0}
                    precision={0}
                    placeholder="e.g., 1000"
                    disabled={isPolling}
                />

                {/* Refresh Interval Setting */}
                <div>
                     <NumberInputWithSteppers
                        id="refreshInterval"
                        label="Refresh Interval (s)"
                        value={refreshInterval}
                        onChange={setRefreshInterval}
                        step={1}
                        min={2}
                        precision={0}
                        placeholder="e.g., 5"
                        disabled={isPolling}
                    />
                    {isIntervalLow && !isPolling && (
                        <p className="text-xs text-yellow-500 mt-1 max-w-xs">Low interval may cause API rate-limiting.</p>
                    )}
                </div>
            </div>
            
            {/* Start/Stop Button */}
            {!isPolling ? (
                <button
                onClick={onStart}
                className="w-full md:w-auto flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 shadow-lg"
                >
                <PlayIcon />
                Start Scanner
                </button>
            ) : (
                <button
                onClick={onStop}
                className="w-full md:w-auto flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 shadow-lg"
                >
                <StopIcon />
                Stop Scanner
                </button>
            )}
        </div>
        <div className="border-t border-gray-700 mt-4 pt-4 flex items-center justify-end">
             <label htmlFor="show-raw-data" className="flex items-center cursor-pointer">
                <span className="mr-3 text-sm font-medium text-gray-300">Show Raw Data</span>
                <div className="relative">
                    <input type="checkbox" id="show-raw-data" className="sr-only" checked={showRawData} onChange={() => setShowRawData(!showRawData)} />
                    <div className="block bg-gray-600 w-14 h-8 rounded-full"></div>
                    <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition ${showRawData ? 'transform translate-x-full bg-green-400' : ''}`}></div>
                </div>
            </label>
        </div>
    </div>
  );
};

export default Controls;