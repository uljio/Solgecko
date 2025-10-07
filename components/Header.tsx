
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="text-center border-b border-gray-700 pb-6">
      <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500">
        Solana Arbitrage Finder
      </h1>
      <p className="mt-4 text-lg text-gray-400 max-w-2xl mx-auto">
        Discover real-time arbitrage opportunities across Solana DEXs. Start the scanner to find profitable trades.
      </p>
    </header>
  );
};

export default Header;
