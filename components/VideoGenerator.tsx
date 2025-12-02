
import React, { useState, useRef } from 'react';
import { GoogleGenAI, GenerateVideosOperation, GenerateVideosResponse, Image } from '@google/genai';
import { FeatureCard } from './FeatureCard';
import { Clapperboard, UploadCloud, Film } from 'lucide-react';

type Status = 'idle' | 'generating' | 'polling' | 'success' | 'error';

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = (error) => reject(error);
  });

const loadingMessages = [
  "Summoning digital actors...",
  "Calibrating the virtual cameras...",
  "Rendering pixels into motion...",
  "This can take a few minutes, please be patient...",
  "Compositing the final scenes...",
  "The magic is happening...",
];

export const VideoGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('A Soviet cosmonaut in a spacesuit, close-up shot. He stares intently and seriously directly into the camera. Then, he breaks into a wide, kind smile and clearly says: "Poyekhali!"');
  const [image, setImage] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loadingMessage, setLoadingMessage] = useState(loadingMessages[0]);

  React.useEffect(() => {
    let interval: number;
    if (status === 'generating' || status === 'polling') {
      interval = window.setInterval(() => {
        setLoadingMessage(loadingMessages[Math.floor(Math.random() * loadingMessages.length)]);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [status]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      setImageUrl(URL.createObjectURL(file));
      setVideoUrl(null);
    }
  };

  const generateVideo = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt.');
      return;
    }
    setStatus('generating');
    setError(null);
    setVideoUrl(null);
    
    try {
      // Re-initialize to get the latest key
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      
      let imagePayload: Image | undefined;
      if (image) {
        const base64Image = await fileToBase64(image);
        imagePayload = { imageBytes: base64Image, mimeType: image.type };
      }

      let operation: GenerateVideosOperation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt,
        image: imagePayload,
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: aspectRatio,
        },
      });

      setStatus('polling');
      
      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation });
      }

      if (operation.error) {
          throw new Error(operation.error.message);
      }
      
      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (!downloadLink) {
        throw new Error('Video generation succeeded but no download link was found.');
      }

      const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
      if (!videoResponse.ok) {
        throw new Error('Failed to download the generated video.');
      }

      const videoBlob = await videoResponse.blob();
      setVideoUrl(URL.createObjectURL(videoBlob));
      setStatus('success');
    } catch (err: any) {
      console.error('Error generating video:', err);
      setError(`Failed to generate video: ${err.message || 'Please try again.'}`);
      setStatus('error');
    }
  };

  const isLoading = status === 'generating' || status === 'polling';

  return (
    <FeatureCard
      title="Veo Video Generation"
      description="Create videos from text or images."
      icon={<Clapperboard className="w-8 h-8 text-orange-400" />}
    >
      <div className="space-y-4">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe the video you want to create..."
          className="w-full h-24 bg-gray-700 border border-gray-600 rounded-lg p-3 focus:ring-2 focus:ring-orange-500 focus:outline-none"
        />
        <div className="flex flex-col sm:flex-row gap-4">
            <div 
                className="flex-1 border-2 border-dashed border-gray-600 rounded-lg p-4 text-center cursor-pointer hover:border-orange-500 transition-colors"
                onClick={() => fileInputRef.current?.click()}
            >
                <UploadCloud className="w-8 h-8 mx-auto text-gray-500 mb-2"/>
                <p className="text-sm text-gray-400">
                    {image ? `Using: ${image.name}` : 'Upload starting image (optional)'}
                </p>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
            </div>
            <div className="flex-1 bg-gray-700 p-4 rounded-lg flex items-center">
              <span className="text-gray-300 font-medium mr-4">Aspect Ratio:</span>
              <div className="flex gap-2">
                <button onClick={() => setAspectRatio('16:9')} className={`px-4 py-2 rounded-md text-sm ${aspectRatio === '16:9' ? 'bg-orange-600 text-white' : 'bg-gray-600 hover:bg-gray-500'}`}>16:9</button>
                <button onClick={() => setAspectRatio('9:16')} className={`px-4 py-2 rounded-md text-sm ${aspectRatio === '9:16' ? 'bg-orange-600 text-white' : 'bg-gray-600 hover:bg-gray-500'}`}>9:16</button>
              </div>
            </div>
        </div>

        <button
          onClick={generateVideo}
          disabled={isLoading}
          className="w-full flex justify-center items-center gap-2 bg-orange-600 text-white font-semibold py-3 px-4 rounded-lg disabled:bg-gray-600 hover:bg-orange-700 transition-colors"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
              {status === 'generating' ? 'Starting...' : 'Polling...'}
            </>
          ) : (
            <>
              <Film className="w-5 h-5" />
              Generate Video
            </>
          )}
        </button>
        {error && <p className="text-red-400">{error}</p>}
        <div className="mt-6 flex justify-center items-center bg-gray-900 rounded-lg min-h-[300px] p-4">
          {isLoading && <div className="text-center"><p className="text-lg animate-pulse-fast">{loadingMessage}</p></div>}
          {videoUrl && <video src={videoUrl} controls className="max-w-full max-h-96 rounded-md" />}
          {!videoUrl && !isLoading && <p className="text-gray-500">Your generated video will appear here.</p>}
        </div>
      </div>
    </FeatureCard>
  );
};
