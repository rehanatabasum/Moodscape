import React, { useEffect, useState } from 'react';
import { MoodData, FloatingElement } from '../types';
import { RefreshCw, Download, Music, Share2, Wand2 } from 'lucide-react';
import { generateMoodscapeImage } from '../services/geminiService';

interface EnvironmentViewProps {
  moodData: MoodData;
  initialImageUrl?: string;
  onRegenerate: (newPrompt: string) => void;
}

const EnvironmentView: React.FC<EnvironmentViewProps> = ({ moodData, initialImageUrl, onRegenerate }) => {
  const [floatingElements, setFloatingElements] = useState<FloatingElement[]>([]);
  const [imageUrl, setImageUrl] = useState<string | undefined>(initialImageUrl);
  const [isGenerating, setIsGenerating] = useState(false);
  const [refinementText, setRefinementText] = useState('');
  const [showControls, setShowControls] = useState(true);

  // Initialize floating interactive elements
  useEffect(() => {
    const elements: FloatingElement[] = Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 20 + 10,
      delay: Math.random() * 5,
      type: Math.random() > 0.5 ? 'orb' : 'particle'
    }));
    setFloatingElements(elements);
  }, [moodData]);

  const handleRefine = async () => {
    if (!refinementText) return;
    setIsGenerating(true);
    try {
      // Combine original mood prompt with user refinement
      const newPrompt = `${moodData.visualPrompt}. Modification: ${refinementText}`;
      const newImage = await generateMoodscapeImage(newPrompt);
      setImageUrl(newImage);
      setRefinementText('');
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      {imageUrl ? (
        <div 
            className="absolute inset-0 bg-cover bg-center transition-all duration-1000 transform scale-105"
            style={{ backgroundImage: `url(${imageUrl})` }}
        />
      ) : (
        <div 
            className="absolute inset-0 transition-colors duration-1000"
            style={{ 
                background: `linear-gradient(135deg, ${moodData.colorPalette.primary}, ${moodData.colorPalette.secondary})` 
            }}
        />
      )}

      {/* Overlay Gradient for readability */}
      <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" />

      {/* Interactive Floating Elements */}
      <div className="absolute inset-0 pointer-events-none">
        {floatingElements.map((el) => (
            <div
                key={el.id}
                className="absolute rounded-full opacity-40 animate-float cursor-pointer pointer-events-auto hover:opacity-80 hover:scale-110 transition-all duration-300"
                style={{
                    left: `${el.x}%`,
                    top: `${el.y}%`,
                    width: `${el.size}px`,
                    height: `${el.size}px`,
                    backgroundColor: moodData.colorPalette.accent,
                    animationDelay: `${el.delay}s`,
                    boxShadow: `0 0 20px ${moodData.colorPalette.accent}`
                }}
                onClick={() => {
                   // Simple interaction: pop effect
                   setFloatingElements(prev => prev.filter(p => p.id !== el.id));
                }}
            />
        ))}
      </div>

      {/* Content Container */}
      <div className={`relative z-10 w-full h-full flex flex-col justify-between p-8 transition-opacity duration-500 ${showControls ? 'opacity-100' : 'opacity-0 hover:opacity-100'}`}>
        
        {/* Top Bar: Mood Info */}
        <div className="flex justify-between items-start">
            <div className="bg-black/40 backdrop-blur-md p-6 rounded-2xl border border-white/10 max-w-md">
                <h1 className="text-4xl font-serif text-white mb-2">{moodData.category}</h1>
                <p className="text-white/80 italic text-lg mb-4">"{moodData.description}"</p>
                <div className="flex items-center gap-2 text-sm text-white/60">
                    <Music className="w-4 h-4" />
                    <span>{moodData.musicDescription}</span>
                </div>
            </div>
            
            <button 
                onClick={() => setShowControls(!showControls)}
                className="text-white/50 hover:text-white"
            >
                {showControls ? 'Hide UI' : 'Show UI'}
            </button>
        </div>

        {/* Bottom Bar: Controls */}
        <div className="flex flex-col gap-4 items-center w-full max-w-3xl mx-auto">
            
            {/* Refinement Input */}
            <div className="w-full flex gap-2 bg-black/40 backdrop-blur-md p-2 rounded-xl border border-white/10">
                <input 
                    type="text" 
                    value={refinementText}
                    onChange={(e) => setRefinementText(e.target.value)}
                    placeholder="Refine environment (e.g., 'Make it night time', 'Add rain')"
                    className="flex-1 bg-transparent border-none text-white placeholder-white/40 px-4 focus:ring-0 outline-none"
                    onKeyDown={(e) => e.key === 'Enter' && handleRefine()}
                />
                <button 
                    onClick={handleRefine}
                    disabled={isGenerating}
                    className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-lg transition-colors"
                >
                    {isGenerating ? <RefreshCw className="w-5 h-5 animate-spin"/> : <Wand2 className="w-5 h-5" />}
                </button>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
                <button 
                    onClick={() => {
                        const link = document.createElement('a');
                        link.href = imageUrl || '';
                        link.download = `moodscape-${Date.now()}.png`;
                        link.click();
                    }}
                    className="flex items-center gap-2 bg-black/40 hover:bg-black/60 backdrop-blur-md px-6 py-3 rounded-full text-white transition-all border border-white/10"
                >
                    <Download className="w-4 h-4" /> Save
                </button>
                <button className="flex items-center gap-2 bg-black/40 hover:bg-black/60 backdrop-blur-md px-6 py-3 rounded-full text-white transition-all border border-white/10">
                    <Share2 className="w-4 h-4" /> Share
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default EnvironmentView;