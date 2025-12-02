
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { FeatureCard } from './FeatureCard';
import { BrainCircuit, Sparkles } from 'lucide-react';

export const ComplexQuery: React.FC = () => {
  const [prompt, setPrompt] = useState('Explain the theory of general relativity as if you were explaining it to a high school student, including its key principles and real-world implications.');
  const [response, setResponse] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleQuery = async () => {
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
        model: 'gemini-2.5-pro',
        contents: prompt,
        config: {
          thinkingConfig: { thinkingBudget: 32768 },
        },
      });
      setResponse(result.text);
    } catch (err) {
      console.error('Error with complex query:', err);
      setError('Failed to process the query. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <FeatureCard
      title="Complex Query"
      description="Tackle complex problems with Gemini Pro's thinking mode."
      icon={<BrainCircuit className="w-8 h-8 text-yellow-400" />}
    >
      <div className="space-y-4">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter your complex query here..."
          className="w-full h-32 bg-gray-700 border border-gray-600 rounded-lg p-3 focus:ring-2 focus:ring-yellow-500 focus:outline-none"
        />
        <button
          onClick={handleQuery}
          disabled={isLoading}
          className="w-full flex justify-center items-center gap-2 bg-yellow-600 text-white font-semibold py-3 px-4 rounded-lg disabled:bg-gray-600 hover:bg-yellow-700 transition-colors"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
              Thinking Deeply...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Process Query
            </>
          )}
        </button>
        {error && <p className="text-red-400">{error}</p>}
        {response && (
          <div className="mt-6 p-4 bg-gray-900 rounded-lg max-h-96 overflow-y-auto">
            <h3 className="font-semibold text-lg mb-2">Response:</h3>
            <p className="text-gray-300 whitespace-pre-wrap">{response}</p>
          </div>
        )}
      </div>
    </FeatureCard>
  );
};
