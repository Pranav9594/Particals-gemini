import React, { useState } from 'react';
import { ParticleShape, AppState } from '../types';
import { SHAPES } from '../utils/shapes';
import { generateParticleShape } from '../services/geminiService';
import { Wand2, Loader2, Hand, MousePointer2 } from 'lucide-react';

interface ControlsProps {
  currentShape: ParticleShape;
  onShapeChange: (shape: ParticleShape) => void;
  handPresent: boolean;
}

const Controls: React.FC<ControlsProps> = ({ currentShape, onShapeChange, handPresent }) => {
  const [prompt, setPrompt] = useState('');
  const [state, setState] = useState<AppState>(AppState.IDLE);

  const handleGeminiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setState(AppState.LOADING_SHAPE);
    const newShape = await generateParticleShape(prompt);
    if (newShape) {
      onShapeChange(newShape);
      setPrompt('');
    }
    setState(AppState.IDLE);
  };

  return (
    <div className="absolute top-0 right-0 h-full w-full pointer-events-none md:w-96 flex flex-col p-6 z-10">
      <div className="mt-auto pointer-events-auto bg-black/80 backdrop-blur-md rounded-2xl border border-white/10 p-6 text-white shadow-2xl">
        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500 mb-2">
            Gemini Kinetic Particles
        </h1>
        
        <div className="flex items-center gap-2 text-xs text-gray-400 mb-6">
            <div className={`w-2 h-2 rounded-full ${handPresent ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
            {handPresent ? "Hand Detected - Pinch to Explode" : "No Hand Detected - Use Mouse to test logic"}
        </div>

        {/* Templates */}
        <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wider">Templates</h3>
            <div className="grid grid-cols-3 gap-2">
                {SHAPES.map(shape => (
                    <button
                        key={shape.id}
                        onClick={() => onShapeChange(shape)}
                        className={`text-xs p-2 rounded transition-all duration-300 border ${
                            currentShape.id === shape.id 
                            ? 'bg-white/10 border-blue-500 text-blue-300 shadow-[0_0_10px_rgba(59,130,246,0.5)]' 
                            : 'bg-black/40 border-white/5 hover:bg-white/5 text-gray-400'
                        }`}
                    >
                        {shape.name}
                    </button>
                ))}
            </div>
        </div>

        {/* Gemini Input */}
        <div>
             <h3 className="text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wider flex items-center gap-2">
                <Wand2 size={14} className="text-purple-400" />
                Gemini Generator
             </h3>
             <form onSubmit={handleGeminiSubmit} className="relative">
                <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe a shape (e.g. 'DNA Helix', 'Tornado')..."
                    disabled={state === AppState.LOADING_SHAPE}
                    className="w-full bg-black/40 border border-white/10 rounded-lg p-3 pr-10 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                />
                <button 
                    type="submit"
                    disabled={state === AppState.LOADING_SHAPE}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                >
                    {state === AppState.LOADING_SHAPE ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
                </button>
             </form>
             <p className="text-[10px] text-gray-500 mt-2">
                Powered by Gemini 2.5 Flash. AI generates real-time GLSL/Math logic.
             </p>
        </div>
      </div>
    </div>
  );
};

export default Controls;