import React, { useState, useCallback } from 'react';
import { SUPPORTED_LANGUAGES } from '../constants';
import type { GeneratedOutput } from '../types';
import { generateFlow } from '../services/geminiService';
import Flowchart from '../components/Flowchart';
import Loader from '../components/Loader';
import { DocumentDuplicateIcon, CodeBracketIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';

const GeneratorPage: React.FC = () => {
  const [code, setCode] = useState<string>('');
  const [language, setLanguage] = useState<string>(SUPPORTED_LANGUAGES[0].value);
  const [output, setOutput] = useState<GeneratedOutput | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!code.trim()) {
      setError('Please enter some code to generate a flowchart.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setOutput(null);

    try {
      const result = await generateFlow(code, language);
      setOutput(result);
    } catch (err: any) {
      setError(err.message || 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [code, language]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleDownloadSVG = () => {
    const svgElement = document.querySelector('#flowchart-output svg');
    if (!svgElement) {
      console.error("Could not find the flowchart SVG to download.");
      setError("Failed to download SVG. Please try generating again.");
      return;
    }

    // Clone the node to avoid modifying the original
    const svgClone = svgElement.cloneNode(true) as SVGSVGElement;
    svgClone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    
    const svgData = new XMLSerializer().serializeToString(svgClone);
    const blob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.href = url;
    link.download = "codeflow-flowchart.svg";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const formatAlgorithm = (text: string): React.ReactNode => {
    const steps = text.split('\n').filter(line => line.trim() !== '');
    return (
      <ol className="list-decimal list-inside space-y-3 text-dark-subtle">
        {steps.map((step, index) => (
          <li key={index}>
            {/* Remove any leading numbers/symbols from the AI's response for clean formatting */}
            {step.replace(/^\s*\d+[\.\)]\s*/, '')}
          </li>
        ))}
      </ol>
    );
  };


  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <div className="bg-dark-card p-6 rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold mb-4 flex items-center">
            <CodeBracketIcon className="h-7 w-7 mr-2 text-primary" />
            Your Code
          </h2>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full p-2 mb-4 bg-gray-800 border border-gray-600 rounded-md focus:ring-primary focus:border-primary"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.value} value={lang.value}>{lang.label}</option>
            ))}
          </select>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Paste your code here..."
            className="w-full h-96 p-3 bg-gray-800 border border-gray-600 rounded-md font-mono text-sm focus:ring-primary focus:border-primary"
          />
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="w-full mt-4 bg-primary text-white font-bold py-3 px-6 rounded-lg text-lg hover:bg-indigo-500 transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? <Loader /> : 'Generate'}
          </button>
        </div>

        {/* Output Section */}
        <div className="space-y-8">
          {isLoading && (
            <div className="bg-dark-card p-6 rounded-lg shadow-lg flex flex-col items-center justify-center h-full min-h-[30rem]">
              <Loader />
              <p className="mt-4 text-dark-subtle">Generating your flowchart... this may take a moment.</p>
            </div>
          )}
          {error && <div className="bg-red-900/50 border border-red-700 text-red-200 p-4 rounded-lg">{error}</div>}

          {output && (
            <>
              {/* Algorithm */}
              <div className="bg-dark-card p-6 rounded-lg shadow-lg">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold">Algorithm Steps</h3>
                  <button onClick={() => copyToClipboard(output.algorithm)} className="text-dark-subtle hover:text-white" title="Copy algorithm text">
                    <DocumentDuplicateIcon className="h-6 w-6" />
                  </button>
                </div>
                <div className="prose prose-invert max-w-none">
                  {formatAlgorithm(output.algorithm)}
                </div>
              </div>

              {/* Flowchart */}
              <div className="bg-dark-card p-6 rounded-lg shadow-lg">
                <div className="flex justify-between items-center mb-4">
                   <h3 className="text-xl font-bold">Flowchart</h3>
                   <div className="flex items-center space-x-4">
                    <button onClick={handleDownloadSVG} className="text-dark-subtle hover:text-white" title="Download flowchart as SVG">
                      <ArrowDownTrayIcon className="h-6 w-6" />
                    </button>
                    <button onClick={() => copyToClipboard(output.flowchart)} className="text-dark-subtle hover:text-white" title="Copy Mermaid syntax">
                      <DocumentDuplicateIcon className="h-6 w-6" />
                    </button>
                   </div>
                </div>
                <div id="flowchart-output" className="overflow-auto bg-gray-900/50 p-4 rounded-lg">
                  <Flowchart chart={output.flowchart} />
                </div>
              </div>
            </>
          )}

          {!isLoading && !output && !error && (
            <div className="bg-dark-card p-6 rounded-lg shadow-lg flex flex-col items-center justify-center text-center h-full min-h-[30rem]">
              <h3 className="text-xl font-bold">Ready to Visualize?</h3>
              <p className="text-dark-subtle mt-2">Enter your code on the left and click "Generate" to see the magic happen.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GeneratorPage;