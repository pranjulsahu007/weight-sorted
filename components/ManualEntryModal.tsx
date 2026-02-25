import React, { useState } from 'react';
import { X, Save } from 'lucide-react';
import { DailyStats } from '../types';

interface ManualEntryModalProps {
  initialStats: DailyStats;
  onSave: (stats: DailyStats) => void;
  onClose: () => void;
}

const ManualEntryModal: React.FC<ManualEntryModalProps> = ({ initialStats, onSave, onClose }) => {
  const [stats, setStats] = useState<DailyStats>(initialStats);

  const handleChange = (field: keyof DailyStats, value: any) => {
    setStats(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNumberChange = (field: keyof DailyStats, value: string) => {
    const num = parseFloat(value);
    setStats(prev => ({
      ...prev,
      [field]: isNaN(num) ? 0 : num
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(stats);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-white z-10 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800">Enter Daily Stats</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          
          {/* Water - Simplified without Calculator */}
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-700 flex items-center gap-2">💧 Water</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-500 font-medium">Consumed (L)</label>
                <input 
                  type="number" step="0.1" 
                  value={stats.waterL} 
                  onChange={(e) => handleNumberChange('waterL', e.target.value)}
                  className="w-full mt-1 p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div className="flex flex-col">
                <label className="text-xs text-gray-500 font-medium">Target (L)</label>
                <input 
                  type="number" step="0.1" 
                  value={stats.waterTargetL} 
                  onChange={(e) => handleNumberChange('waterTargetL', e.target.value)}
                  className="w-full mt-1 p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>
          </div>

          <hr className="border-gray-100" />

          {/* Steps */}
          <div className="space-y-3">
            <div className="flex justify-between">
               <h3 className="font-semibold text-gray-700 flex items-center gap-2">👣 Steps</h3>
               <label className="flex items-center space-x-2 text-sm text-gray-600 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={stats.isRestDay} 
                    onChange={(e) => handleChange('isRestDay', e.target.checked)}
                    className="rounded text-indigo-600 focus:ring-indigo-500" 
                  />
                  <span>Rest Day?</span>
               </label>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-500 font-medium">Count</label>
                <input 
                  type="number"
                  value={stats.steps} 
                  onChange={(e) => handleNumberChange('steps', e.target.value)}
                  className="w-full mt-1 p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 font-medium">Target</label>
                <input 
                  type="number"
                  value={stats.stepsTarget} 
                  onChange={(e) => handleNumberChange('stepsTarget', e.target.value)}
                  className="w-full mt-1 p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>
          </div>

           <hr className="border-gray-100" />

          {/* Active Cals */}
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-700 flex items-center gap-2">🔥 Active Calories</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-500 font-medium">Burned (kcal)</label>
                <input 
                  type="number"
                  value={stats.activeCalories} 
                  onChange={(e) => handleNumberChange('activeCalories', e.target.value)}
                  className="w-full mt-1 p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 font-medium">Target (kcal)</label>
                <input 
                  type="number"
                  value={stats.activeCaloriesTarget} 
                  onChange={(e) => handleNumberChange('activeCaloriesTarget', e.target.value)}
                  className="w-full mt-1 p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>
          </div>

          <hr className="border-gray-100" />

          {/* Calorie Intake */}
          <div className="space-y-3">
             <div className="flex justify-between">
               <h3 className="font-semibold text-gray-700 flex items-center gap-2">🍽️ Calorie Intake</h3>
               <label className="flex items-center space-x-2 text-sm text-gray-600 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={stats.isFasting} 
                    onChange={(e) => handleChange('isFasting', e.target.checked)}
                    className="rounded text-indigo-600 focus:ring-indigo-500" 
                  />
                  <span>Fasting?</span>
               </label>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-500 font-medium">Consumed (kcal)</label>
                <input 
                  type="number"
                  value={stats.caloriesIn} 
                  onChange={(e) => handleNumberChange('caloriesIn', e.target.value)}
                  className="w-full mt-1 p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 font-medium">Target (kcal)</label>
                <input 
                  type="number"
                  value={stats.caloriesInTarget} 
                  onChange={(e) => handleNumberChange('caloriesInTarget', e.target.value)}
                  className="w-full mt-1 p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>
          </div>

          <hr className="border-gray-100" />

          {/* Sleep */}
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-700 flex items-center gap-2">😴 Sleep</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-xs text-gray-500 font-medium">Hours</label>
                <input 
                  type="number"
                  value={stats.sleepHours} 
                  onChange={(e) => handleNumberChange('sleepHours', e.target.value)}
                  className="w-full mt-1 p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 font-medium">Minutes</label>
                <input 
                  type="number"
                  value={stats.sleepMinutes} 
                  onChange={(e) => handleNumberChange('sleepMinutes', e.target.value)}
                  className="w-full mt-1 p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 font-medium">Goal (Hours)</label>
                <input 
                  type="number"
                  value={stats.sleepTargetHours} 
                  onChange={(e) => handleNumberChange('sleepTargetHours', e.target.value)}
                  className="w-full mt-1 p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>
          </div>

          <button 
            type="submit"
            className="w-full py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
          >
            <Save size={20} />
            Generate Summary
          </button>
        </form>
      </div>
    </div>
  );
};

export default ManualEntryModal;