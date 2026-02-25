import React, { useState } from 'react';
import { 
  ChevronRight, 
  Calendar, 
  Camera, 
  Type, 
  Clock, 
  Calculator,
  Utensils
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { DailyStats } from '../types';
import ProteinCalculatorModal from './ProteinCalculatorModal';

interface Props {
  stats: DailyStats;
}

const NutritionView: React.FC<Props> = ({ stats }) => {
  const [showProteinCalc, setShowProteinCalc] = useState(false);
  
  // Ring Chart Data
  const remaining = Math.max(0, stats.caloriesInTarget - stats.caloriesIn);
  const data = [
    { name: 'Consumed', value: stats.caloriesIn },
    { name: 'Remaining', value: remaining },
  ];
  const COLORS = ['#10B981', '#F3F4F6']; // Emerald-500, Gray-100

  return (
    <div className="space-y-6 pb-24">
      
      {/* Header Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
         {['Today', 'Last Week', 'Last Month', 'Last Year'].map((t, i) => (
           <button 
             key={t}
             className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
               i === 0 ? 'bg-emerald-500 text-white' : 'bg-white text-gray-600'
             }`}
           >
             {t}
           </button>
         ))}
         <button className="p-2 bg-white rounded-xl text-emerald-500">
           <Calendar size={20} />
         </button>
      </div>

      {/* Calories Card */}
      <div className="bg-white rounded-[2rem] p-6 shadow-sm relative overflow-hidden">
         <div className="flex justify-between items-start mb-2">
            <div>
               <h2 className="text-lg font-bold text-gray-900">Calories Consumed</h2>
            </div>
            <span className="text-xs text-gray-400 font-medium">Sunday, Feb 15</span>
         </div>

         {/* Ring Chart Area */}
         <div className="flex flex-col items-center justify-center py-6 relative">
            <div className="w-48 h-48 relative">
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                   <Pie
                     data={data}
                     cx="50%"
                     cy="50%"
                     innerRadius={75}
                     outerRadius={85}
                     startAngle={90}
                     endAngle={-270}
                     dataKey="value"
                     stroke="none"
                   >
                     {data.map((entry, index) => (
                       <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} cornerRadius={10} />
                     ))}
                   </Pie>
                 </PieChart>
               </ResponsiveContainer>
               {/* Center Text */}
               <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-bold text-emerald-500">{stats.caloriesIn}</span>
                  <span className="text-xs text-gray-400 mt-1">calories consumed</span>
               </div>
            </div>
            
            <div className="mt-4 w-full h-px bg-gray-100" />
            <p className="mt-3 text-sm text-gray-500 font-medium">
               {remaining} calories remaining
            </p>
         </div>

         {/* Footer Stats */}
         <div className="flex justify-around mt-4 pt-4 border-t border-gray-50">
            <div className="flex flex-col items-center">
               <Utensils size={20} className="text-emerald-500 mb-1" />
               <span className="text-lg font-bold text-gray-900">0</span>
               <span className="text-[10px] text-gray-400 uppercase tracking-wide">from meals</span>
            </div>
            <div className="flex flex-col items-center">
               <div className="text-gray-400 mb-1">🚩</div>
               <span className="text-lg font-bold text-gray-900">{stats.caloriesInTarget}</span>
               <span className="text-[10px] text-gray-400 uppercase tracking-wide">daily goal</span>
            </div>
         </div>
      </div>

      {/* Week Strip (Visual Only) */}
      <div className="flex justify-between px-2">
         {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
            <div key={d} className="flex flex-col items-center gap-1">
               <span className="text-xs font-bold text-gray-400">{d}</span>
            </div>
         ))}
      </div>

      {/* Assignments */}
      <div className="text-center py-8">
         <h3 className="text-lg font-bold text-gray-900 mb-6 text-left">Assignments for Sunday</h3>
         <div className="flex flex-col items-center justify-center space-y-3 opacity-60">
            <Utensils size={48} className="text-gray-200" />
            <p className="text-gray-900 font-medium">No assignments for Sunday.</p>
            <p className="text-xs text-gray-500">Check with your nutritionist or try another day.</p>
         </div>
      </div>

      {/* Log with AI */}
      <div className="bg-emerald-50/50 rounded-[2rem] p-6 border border-emerald-100 relative overflow-hidden">
         <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-100 rounded-full blur-2xl -mr-16 -mt-16 opacity-50"></div>
         
         <div className="flex items-start gap-4 mb-6 relative z-10">
            <div className="p-3 bg-emerald-100 text-emerald-600 rounded-full">
               <div className="w-5 h-5 flex items-center justify-center font-bold">✨</div>
            </div>
            <div>
               <h3 className="font-bold text-emerald-900">Log with AI</h3>
               <p className="text-xs text-emerald-700/80 mt-1 leading-relaxed max-w-[200px]">
                  Use AI to automatically track nutrition from text description or photo of your meal.
               </p>
            </div>
         </div>

         <div className="flex gap-3 relative z-10">
            <button className="flex-1 bg-emerald-700 text-white py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-200 hover:bg-emerald-800 transition-colors">
               <Type size={16} />
               Text AI
            </button>
            <button className="flex-1 bg-emerald-500 text-white py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-200 hover:bg-emerald-600 transition-colors">
               <Camera size={16} />
               Photo AI
            </button>
         </div>
      </div>

      {/* PROTEIN CALCULATOR TILE (Requested) */}
      <div 
        onClick={() => setShowProteinCalc(true)}
        className="bg-white rounded-[2rem] p-6 shadow-sm flex items-center justify-between cursor-pointer active:scale-[0.99] transition-transform border border-transparent hover:border-emerald-100"
      >
         <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md">
               <Calculator size={24} />
            </div>
            <div>
               <h3 className="font-bold text-gray-900">Protein Calculator</h3>
               <p className="text-xs text-gray-500 mt-0.5">Calculate your ideal intake</p>
            </div>
         </div>
         <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400">
            <ChevronRight size={18} />
         </div>
      </div>

      {/* Missed Logging Banner */}
      <div className="bg-blue-50 rounded-2xl p-5 flex flex-col gap-4 border border-blue-100">
         <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-100 rounded-full text-blue-600 mt-1">
               <Clock size={16} />
            </div>
            <div>
               <h4 className="font-bold text-blue-900 text-sm">Missed logging? No worries!</h4>
               <p className="text-xs text-blue-700/70 mt-1 leading-relaxed">
                  You can still log meals for your previous 7 days. Catch up on your nutrition tracking.
               </p>
            </div>
         </div>
         <button className="self-end bg-blue-600 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 shadow-sm hover:bg-blue-700 transition-colors">
            <Calendar size={14} />
            Log Previous Days
         </button>
      </div>

      {/* Today's Log */}
      <div>
         <h3 className="text-lg font-bold text-gray-900 mb-4">Today's Log</h3>
         <div className="text-center py-8 text-gray-400 text-sm">
            No meals or drinks logged for today
         </div>
      </div>

      {/* Modals */}
      {showProteinCalc && (
        <ProteinCalculatorModal onClose={() => setShowProteinCalc(false)} />
      )}
    </div>
  );
};

export default NutritionView;