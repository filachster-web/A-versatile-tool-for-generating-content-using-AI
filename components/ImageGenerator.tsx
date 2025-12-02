
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { FeatureCard } from './FeatureCard';
import { Image, Zap, Download } from 'lucide-react';

export const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('A photorealistic image of a majestic lion in the savanna at sunset.');
  const [image, setImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateImage = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setImage(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/png',
          aspectRatio: '1:1',
        },
      });
      const base64Image = response.generatedImages[0].image.imageBytes;
      setImage(`data:image/png;base64,${base64Image}`);
    } catch (err) {
      console.error('Error generating image:', err);
      setError('Failed to generate image. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <FeatureCard
      title="Image Generation"
      description="Create stunning visuals with Imagen 4.0."
      icon={<Image className="w-8 h-8 text-purple-400" />}
    >
      <div className="space-y-4">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter a descriptive prompt..."
          className="w-full h-24 bg-gray-700 border border-gray-600 rounded-lg p-3 focus:ring-2 focus:ring-purple-500 focus:outline-none"
        />
        <button
          onClick={generateImage}
          disabled={isLoading}
          className="w-full flex justify-center items-center gap-2 bg-purple-600 text-white font-semibold py-3 px-4 rounded-lg disabled:bg-gray-600 hover:bg-purple-700 transition-colors"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
              Generating...
            </>
          ) : (
            <>
              <Zap className="w-5 h-5" />
              Generate Image
            </>
          )}
        </button>
        {error && <p className="text-red-400">{error}</p>}
        <div className="mt-6 flex justify-center items-center bg-gray-900 rounded-lg min-h-[300px] p-4">
          {image ? (
            <div className="relative group">
              <img src={image} alt="Generated" className="max-w-full max-h-96 rounded-md shadow-lg" />
              <a 
                href={image} 
                download="generated-image.png"
                className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-md"
              >
                <Download className="w-10 h-10 text-white" />
              </a>
            </div>
          ) : (
            <p className="text-gray-500">Your generated image will appear here.</p>
          )}
        </div>
      </div>
    </FeatureCard>
  );
};
