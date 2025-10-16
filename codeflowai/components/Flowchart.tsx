import React, { useEffect, useRef } from 'react';

declare global {
  interface Window {
    mermaid?: any;
  }
}

interface FlowchartProps {
  chart: string;
}

const Flowchart: React.FC<FlowchartProps> = ({ chart }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const renderChart = async () => {
      if (!containerRef.current || !window.mermaid || !chart) {
        return;
      }

      try {
        const { svg } = await window.mermaid.render(`mermaid-chart-${Date.now()}`, chart);
        
        if (containerRef.current) {
          containerRef.current.innerHTML = svg;
          const svgElement = containerRef.current.querySelector('svg');
          if (svgElement) {
            svgElement.style.maxWidth = '100%';
            svgElement.style.height = 'auto';
          }
        }
      } catch (e: any) {
        console.error("Mermaid rendering error:", e);
        const errorMessage = e.str || e.message || 'Invalid flowchart syntax provided by AI.';
        if (containerRef.current) {
            containerRef.current.innerHTML = `<div class="text-red-400 p-4 border border-red-600 bg-red-900/50 rounded-md"><strong>Flowchart Error:</strong><br/>${errorMessage}</div>`;
        }
      }
    };
    
    renderChart();

  }, [chart]);

  return <div ref={containerRef} className="mermaid-container flex justify-center items-center w-full min-h-[200px]" />;
};

export default Flowchart;