
import React from 'react';

interface MarkdownContentProps {
  content: string;
}

const MarkdownContent: React.FC<MarkdownContentProps> = ({ content }) => {
  // Simple markdown parser logic for rendering
  const renderLine = (line: string, index: number) => {
    // Sanitize line by removing markdown bold/italic tags for display if they somehow appear
    const cleanText = line.replace(/\*\*/g, '').replace(/\*/g, '');

    if (line.startsWith('# ')) {
      return <h1 key={index} className="text-3xl font-extrabold text-gray-900 mt-8 mb-4">{cleanText.replace('# ', '')}</h1>;
    }
    if (line.startsWith('## ')) {
      return <h2 key={index} className="text-2xl font-bold text-uplus-blue mt-10 mb-3 border-b-2 border-uplus-blue/10 pb-2">{cleanText.replace('## ', '')}</h2>;
    }
    if (line.startsWith('### ')) {
      return <h3 key={index} className="text-xl font-bold text-gray-800 mt-6 mb-2">{cleanText.replace('### ', '')}</h3>;
    }
    if (line.startsWith('> ')) {
      return (
        <blockquote key={index} className="border-l-4 border-gray-200 bg-gray-50 p-4 my-6 italic text-gray-600 rounded-r-lg">
          {cleanText.replace('> ', '')}
        </blockquote>
      );
    }
    if (line.startsWith('- ') || line.startsWith('* ')) {
      return <li key={index} className="ml-5 list-disc mb-1 text-gray-700">{cleanText.substring(2)}</li>;
    }
    if (line.trim() === '') {
      return <div key={index} className="h-4" />;
    }
    
    // Highlight [이미지 추천] tags in a very subtle way as per request to remove heavy highlights
    if (line.includes('[이미지 추천]')) {
      return (
        <div key={index} className="my-4 py-3 px-4 border border-gray-100 bg-gray-50/50 rounded-lg flex items-center text-gray-400 text-xs italic">
          <span className="mr-2">🖼️</span>
          <span>{cleanText}</span>
        </div>
      );
    }

    return <p key={index} className="text-gray-700 leading-relaxed mb-4">{cleanText}</p>;
  };

  const lines = content.split('\n');

  return (
    <div className="prose prose-blue max-w-none">
      {lines.map((line, idx) => renderLine(line, idx))}
    </div>
  );
};

export default MarkdownContent;
