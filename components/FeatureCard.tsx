
import React from 'react';

interface FeatureCardProps {
  title: string;
  description: string;
  children: React.ReactNode;
  icon: React.ReactNode;
}

export const FeatureCard: React.FC<FeatureCardProps> = ({ title, description, children, icon }) => {
  return (
    <div className="h-full flex flex-col">
      <div className="mb-6">
        <div className="flex items-center gap-4">
          <div className="bg-gray-700 p-3 rounded-full">{icon}</div>
          <div>
            <h2 className="text-2xl font-bold text-white">{title}</h2>
            <p className="text-gray-400">{description}</p>
          </div>
        </div>
      </div>
      <div className="flex-grow overflow-y-auto pr-2">
        {children}
      </div>
    </div>
  );
};
