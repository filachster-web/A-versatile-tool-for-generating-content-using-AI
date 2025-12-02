import React, { useState, useEffect, useCallback } from 'react';
import { ShieldAlert } from 'lucide-react';

// FIX: Removed conflicting global declaration for `window.aistudio`.
// The type is likely provided by the environment, which was causing a conflict.

export const ApiKeyHandler: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isKeyReady, setIsKeyReady] = useState<boolean | null>(null);

  const checkKey = useCallback(async () => {
    if (window.aistudio) {
      const hasKey = await window.aistudio.hasSelectedApiKey();
      setIsKeyReady(hasKey);
    } else {
      setIsKeyReady(false); // aistudio not available
    }
  }, []);

  useEffect(() => {
    checkKey();
  }, [checkKey]);
  
  const handleSelectKey = async () => {
    try {
      await window.aistudio.openSelectKey();
      // Assume success to avoid race condition and provide immediate feedback
      setIsKeyReady(true); 
    } catch (error) {
      console.error("Error opening API key selection:", error);
      setIsKeyReady(false);
    }
  };

  if (isKeyReady === null) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!isKeyReady) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-gray-800 p-8 rounded-lg text-center">
        <ShieldAlert className="w-16 h-16 text-yellow-400 mb-4" />
        <h2 className="text-2xl font-bold mb-2">API Key Required for Veo</h2>
        <p className="text-gray-400 mb-6 max-w-md">
          Video generation with Veo requires you to select an API key. Your key is used for billing purposes. 
          Please visit <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Google AI Studio billing documentation</a> for more information.
        </p>
        <button
          onClick={handleSelectKey}
          className="bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg hover:bg-blue-700 transition-colors duration-300"
        >
          Select API Key
        </button>
      </div>
    );
  }

  return <>{children}</>;
};
