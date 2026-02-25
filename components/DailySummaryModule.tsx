import React, { useState, useEffect } from 'react';
import { Pause, Moon, Volume2, Footprints, Flame, Utensils, Droplets, Sparkles } from 'lucide-react';
import { DailySummaryData, MetricEvaluation } from '../types';

interface DailySummaryModuleProps {
  data: DailySummaryData;
}

const ProgressRing = ({ percentage, color, icon: Icon }: { percentage: number; color: string; icon: any }) => {
  const radius = 24; 
  const stroke = 3;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const visualPct = Math.min(percentage, 100);
  const strokeDashoffset = circumference - (visualPct / 100) * circumference;

  // Neon Colors
  const colorMap: Record<string, string> = {
    emerald: '#10B981', 
    amber: '#F59E0B', 
    rose: '#F43F5E', 
    blue: '#3B82F6', 
    gray: '#9CA3AF' 
  };
  
  // Track Colors (very light)
  const trackMap: Record<string, string> = {
    emerald: '#D1FAE5',
    amber: '#FEF3C7',
    rose: '#FFE4E6',
    blue: '#DBEAFE',
    gray: '#F3F4F6'
  };

  const strokeColor = colorMap[color] || '#9CA3AF';
  const trackColor = trackMap[color] || '#F3F4F6';

  return (
    <div className="relative flex items-center justify-center w-12 h-12">
      <svg
        height={radius * 2}
        width={radius * 2}
        className="transform -rotate-90"
      >
        <circle
          stroke={trackColor}
          strokeWidth={stroke}
          fill="transparent"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        <circle
          stroke={strokeColor}
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={circumference + ' ' + circumference}
          style={{ strokeDashoffset, transition: 'stroke-dashoffset 1s cubic-bezier(0.4, 0, 0.2, 1)' }}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
      </svg>
      <div className={`absolute text-${color}-500`}>
        <Icon size={18} fill="currentColor" className={`text-${color}-500`} style={{ fillOpacity: 0.2 }} />
      </div>
    </div>
  );
};

const getIcon = (type: MetricEvaluation['icon']) => {
  switch (type) {
    case 'water': return Droplets;
    case 'footprints': return Footprints;
    case 'flame': return Flame;
    case 'utensils': return Utensils;
    case 'moon': return Moon;
    default: return Sparkles;
  }
};

const getPillStyles = (status: string) => {
  switch (status) {
    case 'success': return 'bg-emerald-50 text-emerald-900 border border-emerald-100'; 
    case 'warning': return 'bg-amber-50 text-amber-900 border border-amber-100'; 
    case 'danger': return 'bg-rose-50 text-rose-900 border border-rose-100'; 
    case 'neutral': return 'bg-slate-50 text-slate-800 border border-slate-100';
    default: return 'bg-gray-50 text-gray-800';
  }
};

const DailySummaryModule: React.FC<DailySummaryModuleProps> = ({ data }) => {
  const [isPlaying, setIsPlaying] = useState(false);

  // Cleanup speech synthesis when unmounting or data changes
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    };
  }, [data]);

  // Web Speech API Playback Logic
  const handlePlayAudio = () => {
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }

    // Construct text to read
    const sentences = data.metrics.map(m => m.message).join('. ');
    const fullText = `${sentences} Insight: ${data.insight}`;
    
    const utterance = new SpeechSynthesisUtterance(fullText);
    utterance.rate = 1.0; 
    utterance.pitch = 1.0;

    // Optional: Try to pick a decent English voice
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => v.lang.startsWith('en') && !v.name.includes('Google')); 
    if (preferredVoice) utterance.voice = preferredVoice;

    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);
    
    setIsPlaying(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="mb-8 rounded-[2rem] bg-white shadow-xl shadow-slate-200/50 border border-white overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-700 relative">
      
      {/* Header Area */}
      <div className="px-6 pt-6 pb-4 flex justify-between items-center bg-white border-b border-gray-50 z-10 relative">
        <div>
           <h3 className="text-xl font-bold text-slate-900 tracking-tight">Daily Summary</h3>
           <p className="text-xs text-slate-400 font-medium mt-0.5">AI-Powered Analysis</p>
        </div>
        
        <button 
          onClick={handlePlayAudio}
          className={`group flex items-center space-x-2 pl-3 pr-4 py-2 rounded-full text-xs font-bold transition-all duration-300 ${
            isPlaying 
              ? 'bg-rose-50 text-rose-600 ring-1 ring-rose-200' 
              : 'bg-slate-50 text-slate-600 hover:bg-slate-100 ring-1 ring-slate-100'
          }`}
        >
          <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
             isPlaying ? 'bg-rose-500 text-white' : 'bg-white text-slate-400 group-hover:text-slate-600 shadow-sm'
          }`}>
             {isPlaying ? <Pause size={10} fill="currentColor" /> : <Volume2 size={12} />}
          </div>
          <span>{isPlaying ? 'STOP' : 'LISTEN'}</span>
        </button>
      </div>

      {/* Metrics List - Scrollable Container */}
      <div className="px-6 pb-6 pt-4 space-y-5 max-h-[320px] overflow-y-auto no-scrollbar relative z-0">
        {data.metrics.map((metric, index) => (
          <div key={metric.id} className="flex items-start space-x-4">
              {/* Neon Progress Ring */}
              <div className="flex-shrink-0 mt-1">
                 <ProgressRing percentage={metric.percentage} color={metric.color} icon={getIcon(metric.icon)} />
              </div>

              {/* Combined Content in Pill */}
              <div className={`flex-1 min-w-0 p-4 rounded-2xl ${getPillStyles(metric.status)}`}>
                {/* Primary Sentence */}
                <div className="text-sm font-semibold leading-relaxed mb-2">
                  {metric.message}
                </div>

                {/* Secondary Data integrated into the same container */}
                <div className="flex items-center space-x-2 opacity-75 border-t border-black/5 pt-2 mt-1">
                   <span className="text-xs font-bold uppercase tracking-wider">
                     {metric.valueDisplay} <span className="mx-1">•</span> {metric.label}
                   </span>
                </div>
              </div>
          </div>
        ))}
      </div>
      
      {/* Visual cue for scrolling */}
      <div className="h-6 bg-gradient-to-t from-white to-transparent pointer-events-none absolute bottom-0 left-0 right-0 z-10 rounded-b-[2rem]"></div>

    </div>
  );
};

export default DailySummaryModule;