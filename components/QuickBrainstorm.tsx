
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { FeatureCard } from './FeatureCard';
import { FastForward, Lightbulb } from 'lucide-react';

export const QuickBrainstorm: React.FC = () => {
  const [prompt, setPrompt] = useState('Three startup ideas combining AI and sustainable farming.');
  const [response, setResponse] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setResponse(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const result = await ai.models.generateContent({
        model: 'gemini-flash-lite-latest',
        contents: prompt,
      });
      setResponse(result.text);
    } catch (err) {
      console.error('Error with quick brainstorm:', err);
      setError('Failed to generate response. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <FeatureCard
      title="Quick Brainstorm"
      description="Get rapid responses and ideas with Gemini Flash Lite."
      icon={<FastForward className="w-8 h-8 text-indigo-400" />}
    >
      <div className="space-y-4">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="What do you need ideas for?"
          className="w-full h-24 bg-gray-700 border border-gray-600 rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
        />
        <button
          onClick={handleGenerate}
          disabled={isLoading}
          className="w-full flex justify-center items-center gap-2 bg-indigo-600 text-white font-semibold py-3 px-4 rounded-lg disabled:bg-gray-600 hover:bg-indigo-700 transition-colors"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
              Generating...
            </>
          ) : (
            <>
              <Lightbulb className="w-5 h-5" />
              Generate Ideas
            </>
          )}
        </button>
        {error && <p className="text-red-400">{error}</p>}
        {response && (
          <div className="mt-6 p-4 bg-gray-900 rounded-lg max-h-96 overflow-y-auto">
            <h3 className="font-semibold text-lg mb-2">Generated Ideas:</h3>
            <p className="text-gray-300 whitespace-pre-wrap">{response}</p>
          </div>
        )}
      </div>
    </FeatureCard>
  );
};
