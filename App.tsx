import React, { useState, useEffect } from 'react';
import { ViewMode, MoodData, JournalEntry } from './types';
import { analyzeMood, generateMoodscapeImage, analyzeVoiceNote } from './services/geminiService';
import MoodInput from './components/MoodInput';
import EnvironmentView from './components/EnvironmentView';
import Journal from './components/Journal';
import Navigation from './components/Navigation';

const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('input');
  const [isLoading, setIsLoading] = useState(false);
  const [currentMood, setCurrentMood] = useState<MoodData | null>(null);
  const [currentImage, setCurrentImage] = useState<string | undefined>(undefined);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);

  // Load journal from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('moodscape_journal');
    if (saved) {
      try {
        setJournalEntries(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse journal", e);
      }
    }
  }, []);

  // Save journal when updated
  useEffect(() => {
    localStorage.setItem('moodscape_journal', JSON.stringify(journalEntries));
  }, [journalEntries]);

  const processMood = async (type: 'text' | 'audio', data: string) => {
    setIsLoading(true);
    try {
      let moodData: MoodData;
      let userInputText = "";

      if (type === 'text') {
        moodData = await analyzeMood(data);
        userInputText = data;
      } else {
        // Voice handling
        moodData = await analyzeVoiceNote(data);
        userInputText = "Voice Note Entry"; // In a full app, we would transcribe this too
      }

      setCurrentMood(moodData);
      
      // Generate Image
      const imageUrl = await generateMoodscapeImage(moodData.visualPrompt);
      setCurrentImage(imageUrl);

      // Save Entry
      const newEntry: JournalEntry = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        userInput: userInputText,
        moodData: moodData,
        imageUrl: imageUrl
      };

      setJournalEntries(prev => [...prev, newEntry]);
      setViewMode('environment');

    } catch (error) {
      console.error("Error processing mood:", error);
      alert("Something went wrong analyzing your mood. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleTextSubmit = (text: string) => processMood('text', text);
  const handleAudioSubmit = (base64Audio: string) => processMood('audio', base64Audio);

  const handleLoadEntry = (entry: JournalEntry) => {
    setCurrentMood(entry.moodData);
    setCurrentImage(entry.imageUrl);
    setViewMode('environment');
  };

  // Dynamic Background style based on current view or mood
  const getBackgroundStyle = () => {
    if (viewMode === 'environment' && currentMood) {
        // The EnvironmentView handles its own background, so here we can just be neutral
        return 'bg-black'; 
    }
    return 'bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900';
  };

  return (
    <div className={`relative w-full h-screen ${getBackgroundStyle()} transition-colors duration-1000 overflow-hidden`}>
      
      {/* Main Content Area */}
      <main className="w-full h-full">
        {viewMode === 'input' && (
          <div className="flex flex-col items-center justify-center h-full px-4 relative z-10">
             <div className="absolute inset-0 overflow-hidden pointer-events-none">
                 {/* Decorative background blobs */}
                 <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[100px] animate-pulse-slow"></div>
                 <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-[100px] animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
             </div>
             
             <div className="mb-10 text-center relative z-20">
                <h1 className="text-5xl md:text-7xl font-serif font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-purple-200 to-indigo-200 mb-4 tracking-tight">
                    MoodScape
                </h1>
                <p className="text-lg text-white/60">Your emotional reality, reimagined.</p>
             </div>

             <MoodInput 
                onSubmitText={handleTextSubmit} 
                onSubmitAudio={handleAudioSubmit}
                isAnalyzing={isLoading}
             />
          </div>
        )}

        {viewMode === 'environment' && currentMood && (
          <EnvironmentView 
            moodData={currentMood} 
            initialImageUrl={currentImage} 
            onRegenerate={async (prompt) => {
                // Quick hack to allow manual override in EnvironmentView
            }} 
          />
        )}

        {viewMode === 'journal' && (
            <Journal entries={journalEntries} onLoadEntry={handleLoadEntry} />
        )}
      </main>

      {/* Navigation */}
      <Navigation currentMode={viewMode} onNavigate={setViewMode} />
    </div>
  );
};

export default App;