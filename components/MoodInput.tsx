import React, { useState, useRef } from 'react';
import { Mic, Send, StopCircle, Loader2 } from 'lucide-react';

interface MoodInputProps {
  onSubmitText: (text: string) => void;
  onSubmitAudio: (base64Audio: string) => void;
  isAnalyzing: boolean;
}

const MoodInput: React.FC<MoodInputProps> = ({ onSubmitText, onSubmitAudio, isAnalyzing }) => {
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/wav' });
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onloadend = () => {
          const base64Audio = (reader.result as string).split(',')[1];
          onSubmitAudio(base64Audio);
        };
        // Stop all tracks to release mic
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Microphone access denied or not available.");
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-2xl transition-all duration-500">
      <h2 className="text-3xl font-serif text-white mb-6 text-center">How are you feeling right now?</h2>
      
      <div className="relative">
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="I'm feeling... (or record a voice note)"
          className="w-full h-32 p-4 pr-12 rounded-xl bg-black/20 text-white placeholder-white/50 border border-white/10 focus:outline-none focus:border-white/40 focus:ring-1 focus:ring-white/40 resize-none transition-all"
          disabled={isAnalyzing || isRecording}
        />
        
        <div className="absolute bottom-4 right-4 flex gap-2">
           {/* Voice Input */}
           <button
            onClick={isRecording ? handleStopRecording : handleStartRecording}
            className={`p-3 rounded-full transition-all duration-300 ${
              isRecording 
                ? 'bg-red-500 hover:bg-red-600 animate-pulse' 
                : 'bg-white/10 hover:bg-white/20'
            }`}
            disabled={isAnalyzing}
            title={isRecording ? "Stop Recording" : "Start Recording"}
          >
            {isRecording ? <StopCircle className="w-5 h-5 text-white" /> : <Mic className="w-5 h-5 text-white" />}
          </button>

          {/* Text Submit */}
          <button
            onClick={() => inputText.trim() && onSubmitText(inputText)}
            disabled={!inputText.trim() || isAnalyzing || isRecording}
            className="p-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-600 rounded-full transition-all duration-300"
            title="Analyze Mood"
          >
            {isAnalyzing ? <Loader2 className="w-5 h-5 animate-spin text-white" /> : <Send className="w-5 h-5 text-white" />}
          </button>
        </div>
      </div>
      
      <p className="mt-4 text-center text-sm text-white/40">
        AI will generate a unique environment based on your emotional state.
      </p>
    </div>
  );
};

export default MoodInput;