
import React, { useState, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { FeatureCard } from './FeatureCard';
import { Bot, UploadCloud, Search } from 'lucide-react';

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = (error) => reject(error);
  });

export const ImageAnalyzer: React.FC = () => {
  const [prompt, setPrompt] = useState('Describe this image in detail.');
  const [image, setImage] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      setImageUrl(URL.createObjectURL(file));
      setAnalysis(null);
      setError(null);
    }
  };
  
  const handleAnalyze = async () => {
    if (!image) {
      setError('Please upload an image.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const base64Image = await fileToBase64(image);
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
          parts: [
            { inlineData: { data: base64Image, mimeType: image.type } },
            { text: prompt },
          ],
        },
      });
      setAnalysis(response.text);
    } catch (err) {
      console.error('Error analyzing image:', err);
      setError('Failed to analyze image. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <FeatureCard
      title="Image Analysis"
      description="Upload an image and ask Gemini to analyze it."
      icon={<Bot className="w-8 h-8 text-cyan-400" />}
    >
      <div className="space-y-4">
        <div 
            className="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center cursor-pointer hover:border-cyan-500 transition-colors"
            onClick={() => fileInputRef.current?.click()}
        >
          <UploadCloud className="w-12 h-12 mx-auto text-gray-500 mb-2"/>
          <p className="text-gray-400">
            {image ? `Selected: ${image.name}` : 'Click to upload an image'}
          </p>
          <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
        </div>
        
        {imageUrl && <div className="flex justify-center bg-gray-900 p-2 rounded-lg"><img src={imageUrl} alt="Upload preview" className="max-h-48 rounded-md" /></div>}
        
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="What do you want to know about the image?"
          className="w-full bg-gray-700 border border-gray-600 rounded-lg p-3 focus:ring-2 focus:ring-cyan-500 focus:outline-none"
        />
        <button
          onClick={handleAnalyze}
          disabled={isLoading || !image}
          className="w-full flex justify-center items-center gap-2 bg-cyan-600 text-white font-semibold py-3 px-4 rounded-lg disabled:bg-gray-600 hover:bg-cyan-700 transition-colors"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
              Analyzing...
            </>
          ) : (
            <>
              <Search className="w-5 h-5" />
              Analyze Image
            </>
          )}
        </button>
        {error && <p className="text-red-400">{error}</p>}
        {analysis && (
          <div className="mt-6 p-4 bg-gray-900 rounded-lg">
            <h3 className="font-semibold text-lg mb-2">Analysis Result:</h3>
            <p className="text-gray-300 whitespace-pre-wrap">{analysis}</p>
          </div>
        )}
      </div>
    </FeatureCard>
  );
};
