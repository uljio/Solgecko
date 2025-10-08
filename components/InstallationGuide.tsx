
import React from 'react';
import { ChevronDownIcon } from './icons/ChevronDownIcon.tsx';

const CodeBlock: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <pre className="bg-gray-900 text-green-300 p-3 rounded-md overflow-x-auto text-sm my-2 font-mono">
        <code>{children}</code>
    </pre>
);

const DockerGuide = () => (
    <div>
        <p className="text-md text-gray-300 mt-1">
            The recommended way to run this application is with Docker. It creates a consistent, reliable environment and works on Windows, macOS, and Linux (including Ubuntu).
        </p>
        <ol className="list-decimal list-inside mt-4 space-y-3 text-gray-300">
            <li>
                <strong>Install Docker.</strong><br />
                If you don't have it, install <a href="https://docs.docker.com/get-docker/" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Docker Desktop (for Windows/Mac) or Docker Engine (for Linux)</a>.
            </li>
            <li>
                <strong>Open your terminal in the project directory.</strong><br />
                This is the folder containing the <code>Dockerfile</code> and <code>index.html</code>.
            </li>
            <li>
                <strong>Build the Docker image.</strong><br />
                This command creates an image named <code>solana-arbitrage-finder</code>. The <code>.</code> at the end is important as it refers to the current directory.
                <CodeBlock>docker build -t solana-arbitrage-finder .</CodeBlock>
            </li>
            <li>
                <strong>Run the Docker container.</strong><br />
                This starts the container, maps port <code>8080</code> on your computer to the server's port <code>80</code>, and names the container for easy management.
                <CodeBlock>docker run -d -p 8080:80 --rm --name solana-finder solana-arbitrage-finder</CodeBlock>
            </li>
            <li>
                <strong>Open the app in your browser.</strong><br />
                Navigate to <a href="http://localhost:8080" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">http://localhost:8080</a>. The arbitrage scanner should now be running correctly.
            </li>
            <li>
                <strong>To stop the scanner,</strong> run this command in your terminal:
                <CodeBlock>docker stop solana-finder</CodeBlock>
            </li>
        </ol>
    </div>
);


const InstallationGuide: React.FC = () => {
    return (
        <div className="my-6">
            <details className="bg-gray-800/50 rounded-lg group" open>
                <summary className="p-4 flex justify-between items-center cursor-pointer list-none">
                    <h3 className="font-semibold text-gray-200">How to Run This App</h3>
                    <div className="transition-transform transform group-open:rotate-180">
                         <ChevronDownIcon />
                    </div>
                </summary>
                <div className="p-4 border-t border-gray-700">
                    <DockerGuide />
                </div>
            </details>
        </div>
    );
};

export default InstallationGuide;
