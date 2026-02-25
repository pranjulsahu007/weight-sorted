import React, { useState } from 'react';
import { 
  Bell, 
  CalendarDays, 
  Utensils, 
  Flame, 
  Footprints, 
  Moon, 
  MoreHorizontal,
  Home,
  MessageSquare,
  Dumbbell,
  Apple,
  User,
  RotateCcw,
  PlusCircle,
  GlassWater
} from 'lucide-react';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { DailyStats, Tab, DailySummaryData, WaterLog } from './types';
import DailySummaryModule from './components/DailySummaryModule';
import ManualEntryModal from './components/ManualEntryModal';
import WaterDetailModal from './components/WaterDetailModal';
import NutritionView from './components/NutritionView';
import { generateDailySummary } from './services/geminiService';

// Mock Data matching the screenshot
const weightData = [
  { date: 'Dec 13', weight: 84.5 },
  { date: 'Dec 20', weight: 85.0 },
  { date: 'Dec 25', weight: 86.0 },
  { date: 'Jan 05', weight: 86.3 },
  { date: 'Feb 05', weight: 82.0 }, // Current
];

const initialMockStats: DailyStats = {
  caloriesIn: 107,
  caloriesInTarget: 2000,
  activeCalories: 0,
  activeCaloriesTarget: 500,
  steps: 0,
  stepsTarget: 8000,
  sleepHours: 0,
  sleepMinutes: 0,
  sleepTargetHours: 8,
  waterL: 0,
  waterTargetL: 2.5,
  waterLogs: [],
  weightCurrent: 82,
  weightStart: 85,
  isRestDay: false,
  isFasting: false
};

const App: React.FC = () => {
  const [activeNav, setActiveNav] = useState<'home' | 'nutrition'>('home');
  const [activeTab, setActiveTab] = useState<Tab>(Tab.TODAY);
  const [stats, setStats] = useState<DailyStats>(initialMockStats);
  const [showEntryModal, setShowEntryModal] = useState(false);
  const [showWaterModal, setShowWaterModal] = useState(false);
  const [summaryData, setSummaryData] = useState<DailySummaryData | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleStatsSave = async (newStats: DailyStats) => {
    setStats(newStats);
    setShowEntryModal(false);
    setIsGenerating(true);
    setSummaryData(null); // Clear previous

    try {
      const data = await generateDailySummary(newStats);
      setSummaryData(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleWaterUpdate = (newStats: DailyStats) => {
    setStats(newStats);
  };

  const handleQuickAddWater = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent opening modal when clicking quick add
    const amount = 0.25;
    const newLog: WaterLog = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      amount: amount
    };

    setStats(prev => ({
      ...prev,
      waterL: parseFloat((prev.waterL + amount).toFixed(2)),
      waterLogs: [...prev.waterLogs, newLog]
    }));
  };

  const renderHomeView = () => (
    <>
      {/* Banner with Entry Button */}
      <div className="bg-[#E6F5EE] p-6 rounded-3xl relative overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-500">
           {/* Abstract background shape */}
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-100 rounded-full opacity-50"></div>
          
          <div className="relative z-10 flex justify-between items-center">
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-1">Check Daily Progress</h3>
              <p className="text-emerald-800/70 text-sm mb-4">Input today's stats to get insights</p>
              <button 
                onClick={() => setShowEntryModal(true)}
                className="px-4 py-2 bg-emerald-600 text-white text-sm font-semibold rounded-xl shadow-lg hover:bg-emerald-700 transition-colors flex items-center gap-2"
              >
                <PlusCircle size={16} />
                Enter Data
              </button>
            </div>
          </div>
      </div>

      {/* 4-Grid Stats */}
      <div className="grid grid-cols-2 gap-4">
        {/* Calories In */}
        <div className="bg-white p-5 rounded-3xl shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-emerald-50 rounded-full text-emerald-600">
              <Utensils size={18} />
            </div>
            <span className="text-gray-300">›</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 mb-0.5">{stats.caloriesIn}</div>
          <div className="text-xs text-gray-500 font-medium">Target: {stats.caloriesInTarget}</div>
        </div>

        {/* Active Calories */}
        <div className="bg-[#FFF8EE] p-5 rounded-3xl shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-4">
             <div className="p-2 bg-orange-50 rounded-full text-orange-400">
              <Flame size={18} />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 mb-0.5">{stats.activeCalories}</div>
          <div className="text-xs text-gray-500 font-medium">Target: {stats.activeCaloriesTarget}</div>
        </div>

        {/* Steps */}
        <div className="bg-white p-5 rounded-3xl shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-emerald-50 rounded-full text-emerald-600">
              <Footprints size={18} />
            </div>
            <span className="text-gray-300">›</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 mb-0.5">{stats.steps}</div>
          <div className="text-xs text-gray-500 font-medium">Target: {stats.stepsTarget}</div>
        </div>

         {/* Sleep */}
         <div className="bg-white p-5 rounded-3xl shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-purple-50 rounded-full text-purple-400">
              <Moon size={18} />
            </div>
            <span className="text-gray-300">›</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 mb-0.5">{stats.sleepHours}h {stats.sleepMinutes}m</div>
          <div className="text-xs text-gray-500 font-medium">Target: {stats.sleepTargetHours}h</div>
        </div>
      </div>

      {/* === DAILY SUMMARY MODULE === */}
      {isGenerating && (
         <div className="mb-6 p-6 rounded-3xl bg-white shadow-sm border border-emerald-50 animate-pulse text-center">
           <div className="text-gray-500 text-sm font-medium">Analyzing your day...</div>
         </div>
      )}
      
      {summaryData && (
        <DailySummaryModule data={summaryData} />
      )}

      {/* Weight Progress */}
      <div className="bg-white p-6 rounded-3xl shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-gray-900">Weight Progress</h3>
          <div className="flex space-x-2">
             <div className="px-3 py-1 bg-emerald-50 text-emerald-500 text-xs font-bold rounded-full flex items-center">
               <span className="mr-1">📉</span> 3.0 kg
             </div>
             <button className="text-gray-300 hover:text-gray-500">
               <RotateCcw size={16} />
             </button>
          </div>
        </div>

        <div className="flex justify-between mb-8 px-2">
          <div className="text-center">
            <div className="text-lg font-bold text-gray-900">{stats.weightStart} kg</div>
            <div className="text-[10px] text-gray-400 font-bold tracking-wider uppercase">Starting</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-gray-900">{stats.weightCurrent} kg</div>
            <div className="text-[10px] text-gray-400 font-bold tracking-wider uppercase">Current</div>
          </div>
           <div className="text-center">
            <div className="text-lg font-bold text-emerald-500">{(stats.weightCurrent - stats.weightStart).toFixed(1)} kg</div>
            <div className="text-[10px] text-gray-400 font-bold tracking-wider uppercase">Change</div>
          </div>
        </div>

        {/* Chart */}
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weightData}>
              <defs>
                <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="date" 
                axisLine={false} 
                tickLine={false} 
                tick={{fontSize: 10, fill: '#9CA3AF'}} 
                dy={10}
              />
              <Tooltip />
              <Area 
                type="monotone" 
                dataKey="weight" 
                stroke="#10B981" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorWeight)" 
                dot={{ r: 4, fill: "#10B981", strokeWidth: 2, stroke: "#fff" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

         <div className="mt-4 p-3 bg-gray-50 rounded-xl text-center">
          <p className="text-xs text-gray-600 font-medium">You've lost 3.0 kg over 4 recorded entries</p>
        </div>
      </div>

      {/* Water Intake Tile - Clickable */}
      <div 
        onClick={() => setShowWaterModal(true)}
        className="bg-white p-6 rounded-3xl shadow-sm flex justify-between items-center relative overflow-hidden cursor-pointer active:scale-[0.99] transition-transform"
      >
        <div className="flex flex-col items-start gap-4 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-600 flex items-center justify-center text-white shadow-md">
              <GlassWater size={18} strokeWidth={2.5} />
            </div>
            <div className="flex items-baseline">
              <span className="text-2xl font-bold text-slate-900 tracking-tight">
                {Math.round(stats.waterL * 1000).toLocaleString()} 
              </span>
              <span className="text-gray-400 font-medium ml-1.5 text-base">
                 / {(stats.waterTargetL * 1000).toLocaleString()} ml
              </span>
            </div>
          </div>
          
          <button 
            onClick={handleQuickAddWater}
            className="py-2.5 px-6 rounded-full border border-gray-200 bg-white text-gray-700 text-sm font-bold hover:bg-gray-50 transition-all shadow-sm active:scale-95 flex items-center"
          >
            <PlusCircle size={14} className="mr-1.5 text-gray-400" />
            250 ml
          </button>
        </div>

        {/* Glass Graphic - Light Colored Glass */}
        <div className="relative w-16 h-24 mr-2">
           {/* Glass Shape */}
           <div className="w-full h-full bg-sky-50/50 rounded-b-2xl border-t-0 border-x-2 border-b-2 border-sky-100/50 overflow-hidden relative backdrop-blur-sm">
              {/* Fill Level */}
              <div 
                className="absolute bottom-0 left-0 right-0 bg-sky-200/90 transition-all duration-700 ease-out"
                style={{ height: `${Math.min((stats.waterL / stats.waterTargetL) * 100, 100)}%` }}
              >
                {/* Subtle Top Shine/Wave */}
                <div className="absolute top-0 w-full h-[2px] bg-white/60"></div>
              </div>
              {/* Glass Highlights */}
              <div className="absolute top-2 right-2 w-1.5 h-10 bg-white/40 rounded-full"></div>
              <div className="absolute bottom-3 left-3 w-1 h-2 bg-white/40 rounded-full"></div>
           </div>
        </div>
      </div>
    </>
  );

  return (
    <div className="max-w-md mx-auto min-h-screen bg-[#F8F9FB] text-gray-800 pb-40 relative">
      
      {/* Header Section */}
      <header className="px-6 pt-12 pb-4 bg-[#F8F9FB]">
        <div className="flex justify-between items-start mb-6">
          {activeNav === 'home' ? (
            <div>
              <p className="text-gray-500 text-sm mb-0.5">Hello Pranjul,</p>
              <h1 className="text-2xl font-bold text-gray-900">February 5, 2026</h1>
            </div>
          ) : (
            <div>
               <h1 className="text-2xl font-bold text-gray-900">My Nutrition</h1>
            </div>
          )}
          
          <div className="flex space-x-3">
            <button className="p-2.5 bg-white rounded-full shadow-sm hover:shadow-md transition-shadow">
              <Bell size={20} className="text-gray-600" />
            </button>
            {activeNav === 'home' && (
              <button className="p-2.5 bg-white rounded-full shadow-sm hover:shadow-md transition-shadow">
                <CalendarDays size={20} className="text-gray-600" />
              </button>
            )}
          </div>
        </div>

        {/* Tabs - Only show on Home */}
        {activeNav === 'home' && (
          <div className="flex space-x-3 overflow-x-auto no-scrollbar py-1">
            {Object.values(Tab).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab
                    ? 'bg-emerald-500 text-white shadow-emerald-200 shadow-md'
                    : 'bg-white text-gray-600 border border-gray-100'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        )}
      </header>

      <main className="px-6 space-y-6">
        {activeNav === 'home' ? renderHomeView() : <NutritionView stats={stats} />}
      </main>

      {/* Manual Entry Modal */}
      {showEntryModal && (
        <ManualEntryModal 
          initialStats={stats} 
          onSave={handleStatsSave} 
          onClose={() => setShowEntryModal(false)} 
        />
      )}

      {/* Water Detail Modal */}
      {showWaterModal && (
        <WaterDetailModal
          stats={stats}
          onUpdate={handleWaterUpdate}
          onClose={() => setShowWaterModal(false)}
        />
      )}

      {/* Bottom Nav */}
      <div className="fixed bottom-6 left-6 right-6 z-20">
        <div className="bg-white rounded-[2rem] shadow-lg border border-gray-100 p-2 flex justify-between items-center px-6 h-[72px]">
          <button 
            onClick={() => setActiveNav('home')}
            className={`p-3 rounded-full transition-colors ${activeNav === 'home' ? 'bg-emerald-50 text-emerald-500' : 'text-gray-400 hover:text-emerald-500 hover:bg-emerald-50'}`}
          >
            <Home size={22} fill={activeNav === 'home' ? "currentColor" : "none"} />
          </button>
          <button className="p-3 text-gray-400 hover:text-emerald-500 hover:bg-emerald-50 rounded-full transition-colors">
            <MessageSquare size={22} />
          </button>
          <button className="p-3 text-gray-400 hover:text-emerald-500 hover:bg-emerald-50 rounded-full transition-colors">
            <Dumbbell size={22} />
          </button>
           <button 
             onClick={() => setActiveNav('nutrition')}
             className={`p-3 rounded-full transition-colors ${activeNav === 'nutrition' ? 'bg-emerald-50 text-emerald-500' : 'text-gray-400 hover:text-emerald-500 hover:bg-emerald-50'}`}
           >
            <Apple size={22} fill={activeNav === 'nutrition' ? "currentColor" : "none"} />
          </button>
           <button className="p-3 text-gray-400 hover:text-emerald-500 hover:bg-emerald-50 rounded-full transition-colors">
            <User size={22} />
          </button>
        </div>
      </div>

    </div>
  );
};

export default App;