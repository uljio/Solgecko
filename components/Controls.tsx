
import React from 'react';
import { PlayIcon } from './icons/PlayIcon.tsx';
import { StopIcon } from './icons/StopIcon.tsx';
import { FinderOptions } from '../App.tsx';

interface ControlsProps {
    isPolling: boolean;
    onStart: () => void;
    onStop: () => void;
    options: FinderOptions;
    setOptions: React.Dispatch<React.SetStateAction<FinderOptions>>;
}

const Controls: React.FC<ControlsProps> = ({ isPolling, onStart, onStop, options, setOptions }) => {
    
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value, type, checked } = e.target;
        setOptions(prev => ({
            ...prev,
            [id]: type === 'checkbox' ? checked : value
        }));
    };

    const handleStart = (e: React.FormEvent) => {
        e.preventDefault();
        onStart();
    };

    const handleStop = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault(); // Explicitly prevent any form submission behavior
        onStop();
    };

    return (
        <form onSubmit={handleStart} className="mt-8 p-6 bg-gray-800/50 backdrop-blur-sm rounded-lg shadow-lg flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4 w-full">
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 flex-grow">
                    <div>
                        <label htmlFor="minProfitPercentage" className="block text-sm font-medium text-gray-300 mb-1">
                            Min. Profit (%)
                        </label>
                        <input
                            type="number" id="minProfitPercentage" value={options.minProfitPercentage}
                            onChange={handleInputChange} disabled={isPolling}
                            className="bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 transition"
                            min="0" step="0.1"
                        />
                    </div>
                    <div>
                        <label htmlFor="maxProfitPercentage" className="block text-sm font-medium text-gray-300 mb-1">
                            Max. Profit (%)
                        </label>
                        <input
                            type="number" id="maxProfitPercentage" value={options.maxProfitPercentage}
                            onChange={handleInputChange} disabled={isPolling}
                            className="bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 transition"
                            min="0" step="1"
                        />
                    </div>
                    <div>
                        <label htmlFor="minVolumeUsd" className="block text-sm font-medium text-gray-300 mb-1">
                            Min Volume (USD)
                        </label>
                        <input
                            type="number" id="minVolumeUsd" value={options.minVolumeUsd}
                            onChange={handleInputChange} disabled={isPolling}
                            className="bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 transition"
                            min="0"
                        />
                    </div>
                    <div>
                        <label htmlFor="refreshInterval" className="block text-sm font-medium text-gray-300 mb-1">
                            Refresh Interval (s)
                        </label>
                        <input
                            type="number" id="refreshInterval" value={options.refreshInterval}
                            onChange={handleInputChange} disabled={isPolling}
                            className="bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 transition"
                            min="5"
                        />
                    </div>
                    <div className="flex items-end pb-1">
                        <div className="flex items-center">
                            <input
                                type="checkbox" id="excludeSol" checked={options.excludeSol}
                                onChange={handleInputChange}
                                disabled={isPolling}
                                className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500 transition"
                            />
                            <label htmlFor="excludeSol" className="ml-2 text-sm font-medium text-gray-300">
                                Exclude SOL/SOL Pairs
                            </label>
                        </div>
                    </div>
                </div>

                <div className="flex-shrink-0">
                    {isPolling ? (
                        <button
                            type="button"
                            onClick={handleStop}
                            className="w-full md:w-auto flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 px-6 rounded-lg text-lg transition-transform transform hover:scale-105"
                        >
                            <StopIcon />
                            Stop
                        </button>
                    ) : (
                        <button
                            type="submit"
                            className="w-full md:w-auto flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-2.5 px-6 rounded-lg text-lg transition-transform transform hover:scale-105"
                        >
                            <PlayIcon />
                            Start
                        </button>
                    )}
                </div>
            </div>
        </form>
    );
};

export default Controls;