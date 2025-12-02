
import React, { useState, useRef } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { FeatureCard } from './FeatureCard';
import { Edit3, UploadCloud, Wand2 } from 'lucide-react';

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = (error) => reject(error);
  });

export const ImageEditor: React.FC = () => {
  const [prompt, setPrompt] = useState('Add a retro filter');
  const [originalImage, setOriginalImage] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setOriginalImage(file);
      setOriginalImageUrl(URL.createObjectURL(file));
      setEditedImage(null);
      setError(null);
    }
  };

  const handleEdit = async () => {
    if (!originalImage || !prompt.trim()) {
      setError('Please upload an image and enter an edit prompt.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setEditedImage(null);

    try {
      const base64Image = await fileToBase64(originalImage);
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            { inlineData: { data: base64Image, mimeType: originalImage.type } },
            { text: prompt },
          ],
        },
        config: {
          responseModalities: [Modality.IMAGE],
        },
      });

      const part = response.candidates?.[0]?.content?.parts?.[0];
      if (part?.inlineData) {
        setEditedImage(`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`);
      } else {
        throw new Error('No image data in response.');
      }
    } catch (err) {
      console.error('Error editing image:', err);
      setError('Failed to edit image. Please try a different prompt or image.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <FeatureCard
      title="Image Editor"
      description="Edit your images with simple text prompts."
      icon={<Edit3 className="w-8 h-8 text-green-400" />}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div 
              className="border-2 border-dashed border-gray-600 rounded-lg p-4 text-center cursor-pointer hover:border-green-500 transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              <UploadCloud className="w-10 h-10 mx-auto text-gray-500 mb-2"/>
              <p className="text-gray-400">
                {originalImage ? `Selected: ${originalImage.name}` : 'Click to upload original image'}
              </p>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
            </div>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., Make it black and white"
              className="w-full h-full min-h-[100px] bg-gray-700 border border-gray-600 rounded-lg p-3 focus:ring-2 focus:ring-green-500 focus:outline-none"
            />
        </div>

        <button
          onClick={handleEdit}
          disabled={isLoading || !originalImage}
          className="w-full flex justify-center items-center gap-2 bg-green-600 text-white font-semibold py-3 px-4 rounded-lg disabled:bg-gray-600 hover:bg-green-700 transition-colors"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
              Applying Edits...
            </>
          ) : (
            <>
              <Wand2 className="w-5 h-5" />
              Edit Image
            </>
          )}
        </button>
        {error && <p className="text-red-400">{error}</p>}

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-900 rounded-lg p-2 min-h-[200px] flex items-center justify-center">
                {originalImageUrl ? <img src={originalImageUrl} alt="Original" className="max-w-full max-h-64 rounded-md" /> : <p className="text-gray-500">Original</p>}
            </div>
            <div className="bg-gray-900 rounded-lg p-2 min-h-[200px] flex items-center justify-center">
                {editedImage ? <img src={editedImage} alt="Edited" className="max-w-full max-h-64 rounded-md" /> : <p className="text-gray-500">Edited</p>}
            </div>
        </div>
      </div>
    </FeatureCard>
  );
};
