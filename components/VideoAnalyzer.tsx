
import React, { useState, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { FeatureCard } from './FeatureCard';
import { Video, UploadCloud, Film } from 'lucide-react';

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = (error) => reject(error);
  });
  
const extractFramesFromVideo = (videoFile: File, framesToExtract: number): Promise<string[]> =>
    new Promise((resolve, reject) => {
        const video = document.createElement('video');
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        const frames: string[] = [];

        video.preload = 'metadata';
        video.src = URL.createObjectURL(videoFile);
        
        video.onloadedmetadata = () => {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const duration = video.duration;
            const interval = duration / framesToExtract;
            let currentTime = 0;
            let framesExtracted = 0;
            
            video.onseeked = () => {
                if (context) {
                    context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
                    const base64 = canvas.toDataURL('image/jpeg').split(',')[1];
                    frames.push(base64);
                }
                framesExtracted++;
                if (framesExtracted < framesToExtract) {
                    currentTime += interval;
                    video.currentTime = currentTime;
                } else {
                    URL.revokeObjectURL(video.src);
                    resolve(frames);
                }
            };
            
            video.currentTime = currentTime;
        };

        video.onerror = (e) => reject(e);
    });

export const VideoAnalyzer: React.FC = () => {
    const [prompt, setPrompt] = useState('Summarize this video.');
    const [video, setVideo] = useState<File | null>(null);
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [analysis, setAnalysis] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setVideo(file);
            setVideoUrl(URL.createObjectURL(file));
            setAnalysis(null);
            setError(null);
        }
    };

    const handleAnalyze = async () => {
        if (!video) {
            setError('Please upload a video.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setAnalysis(null);

        try {
            const frames = await extractFramesFromVideo(video, 8);
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            
            const parts = frames.map(frame => ({
                inlineData: {
                    mimeType: 'image/jpeg',
                    data: frame,
                },
            }));
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-pro',
                contents: { parts: [{ text: prompt }, ...parts] },
            });
            
            setAnalysis(response.text);
        } catch (err) {
            console.error('Error analyzing video:', err);
            setError('Failed to analyze video. Please try a different video or prompt.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <FeatureCard
            title="Video Analysis"
            description="Get insights from videos using Gemini Pro."
            icon={<Video className="w-8 h-8 text-red-400" />}
        >
            <div className="space-y-4">
                <div 
                    className="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center cursor-pointer hover:border-red-500 transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                >
                    <UploadCloud className="w-12 h-12 mx-auto text-gray-500 mb-2"/>
                    <p className="text-gray-400">{video ? `Selected: ${video.name}` : 'Click to upload a video'}</p>
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="video/*" />
                </div>
                
                {videoUrl && <div className="flex justify-center bg-gray-900 p-2 rounded-lg"><video src={videoUrl} controls className="max-h-48 rounded-md" /></div>}
                
                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="What to analyze in the video?"
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg p-3 focus:ring-2 focus:ring-red-500 focus:outline-none"
                />
                <button
                    onClick={handleAnalyze}
                    disabled={isLoading || !video}
                    className="w-full flex justify-center items-center gap-2 bg-red-600 text-white font-semibold py-3 px-4 rounded-lg disabled:bg-gray-600 hover:bg-red-700 transition-colors"
                >
                    {isLoading ? (
                        <>
                            <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
                            Analyzing Video...
                        </>
                    ) : (
                        <>
                            <Film className="w-5 h-5" />
                            Analyze Video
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
