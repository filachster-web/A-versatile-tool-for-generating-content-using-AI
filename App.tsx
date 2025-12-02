
import React, { useState } from 'react';
import { ChatBot } from './components/ChatBot';
import { ImageGenerator } from './components/ImageGenerator';
import { ImageEditor } from './components/ImageEditor';
import { ImageAnalyzer } from './components/ImageAnalyzer';
import { VideoAnalyzer } from './components/VideoAnalyzer';
import { VideoGenerator } from './components/VideoGenerator';
import { ComplexQuery } from './components/ComplexQuery';
import { QuickBrainstorm } from './components/QuickBrainstorm';
import { ApiKeyHandler } from './components/ApiKeyHandler';
import { BrainCircuit, MessageSquare, Image, Video, Clapperboard, Edit3, FastForward, Bot } from 'lucide-react';

type Feature = 
  | 'Chat' 
  | 'Image Generation' 
  | 'Image Editor' 
  | 'Image Analysis' 
  | 'Video Analysis' 
  | 'Video Generation' 
  | 'Complex Query' 
  | 'Quick Brainstorm';

const App: React.FC = () => {
  const [activeFeature, setActiveFeature] = useState<Feature>('Chat');

  const features: { name: Feature; icon: React.ElementType }[] = [
    { name: 'Chat', icon: MessageSquare },
    { name: 'Image Generation', icon: Image },
    { name: 'Image Editor', icon: Edit3 },
    { name: 'Video Generation', icon: Clapperboard },
    { name: 'Image Analysis', icon: Bot },
    { name: 'Video Analysis', icon: Video },
    { name: 'Complex Query', icon: BrainCircuit },
    { name: 'Quick Brainstorm', icon: FastForward },
  ];

  const renderFeature = () => {
    switch (activeFeature) {
      case 'Chat':
        return <ChatBot />;
      case 'Image Generation':
        return <ImageGenerator />;
      case 'Image Editor':
        return <ImageEditor />;
      case 'Image Analysis':
        return <ImageAnalyzer />;
      case 'Video Analysis':
        return <VideoAnalyzer />;
      case 'Video Generation':
        return <ApiKeyHandler><VideoGenerator /></ApiKeyHandler>;
      case 'Complex Query':
        return <ComplexQuery />;
      case 'Quick Brainstorm':
        return <QuickBrainstorm />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans flex flex-col">
      <header className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700 p-4 sticky top-0 z-10">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-wider text-white">Gemini Showcase</h1>
        </div>
      </header>

      <div className="container mx-auto p-4 flex-grow flex flex-col md:flex-row gap-6">
        <aside className="w-full md:w-64">
          <nav className="flex flex-row md:flex-col gap-2 overflow-x-auto pb-2 md:pb-0">
            {features.map(({ name, icon: Icon }) => (
              <button
                key={name}
                onClick={() => setActiveFeature(name)}
                className={`flex items-center gap-3 p-3 rounded-lg text-sm font-medium transition-all duration-200 w-full text-left whitespace-nowrap ${
                  activeFeature === name
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-gray-800 hover:bg-gray-700 text-gray-300'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{name}</span>
              </button>
            ))}
          </nav>
        </aside>

        <main className="flex-1 bg-gray-800 rounded-xl shadow-2xl p-6 overflow-hidden">
          {renderFeature()}
        </main>
      </div>
    </div>
  );
};

export default App;
