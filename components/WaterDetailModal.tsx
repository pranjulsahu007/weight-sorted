import React, { useState, useEffect } from 'react';
import { 
  X, 
  Calculator, 
  Plus, 
  Minus, 
  ArrowLeft, 
  Pencil, 
  Bell, 
  Check, 
  MoreVertical,
  ChevronDown,
  Clock,
  Calendar
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, BarChart, Bar, Cell } from 'recharts';
import { DailyStats, WaterLog } from '../types';
import { calculateHydrationGoal, HydrationInputs } from '../services/hydrationService';

interface WaterDetailModalProps {
  stats: DailyStats;
  onUpdate: (stats: DailyStats) => void;
  onClose: () => void;
}

const GLASS_SIZE_ML = 250;
const GLASS_SIZE_L = 0.25;

// Vibrant Blue Color Palette
const VIBRANT_BLUE = '#0099FF';
const VIBRANT_LIGHT = '#29B6F6';
const VIBRANT_BG = '#E1F5FE';

// Data Definitions
const DAILY_TIPS = [
  "Staying hydrated helps maintain energy levels and prevents fatigue during your daily activities.", // Mon
  "Drinking enough water supports healthy skin by keeping it hydrated and maintaining elasticity.", // Tue
  "Proper hydration is key for joint health, as it helps keep the cartilage in your joints lubricated.", // Wed
  "Water plays a vital role in digestion by helping break down food and preventing constipation.", // Thu
  "Adequate water intake can improve cognitive function, helping you stay focused and alert throughout the day.", // Fri
  "Drinking water before meals can help with weight management by promoting a feeling of fullness.", // Sat
  "Hydration is crucial for kidney function, as it helps flush waste products and toxins from your system." // Sun
];

const getMotivation = (count: number) => {
  if (count === 0) return { heading: 'Start Tracking', instruction: 'Drink your first glass to get started!' };
  if (count === 1) return { heading: 'Way to go!', instruction: 'Every glass of water counts. Track another in 60 minutes' };
  if (count === 2) return { heading: 'Awesome!', instruction: 'Hope to see you in 60 minutes for the next glass' };
  if (count === 3) return { heading: 'You rock!', instruction: 'Stay hydrated! Your next glass of water is due in 60 minutes' };
  if (count === 4) return { heading: 'Way to go!', instruction: 'Every glass of water counts. Track another in 60 minutes' };
  if (count === 5) return { heading: 'Way to go!', instruction: 'Have your next glass of water after 60 minutes' };
  if (count === 6) return { heading: 'You rock!', instruction: 'Stay hydrated! Your next glass of water is due in 60 minutes' };
  if (count === 7) return { heading: 'You rock!', instruction: 'Have your next glass of water after 60 minutes' };
  if (count === 8) return { heading: 'You rock!', instruction: 'Stay hydrated! Your next glass of water is due in 60 minutes' };
  if (count === 9) return { heading: 'You rock!', instruction: 'Have your next glass of water after 60 minutes' };
  if (count >= 10) return { heading: 'Awesome!', instruction: 'Have your next glass of water after 60 minutes' };
  return { heading: 'Good job!', instruction: 'Keep it up!' };
};

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const WaterDetailModal: React.FC<WaterDetailModalProps> = ({ stats, onUpdate, onClose }) => {
  const [view, setView] = useState<'tracker' | 'calculator' | 'reminder'>('tracker');
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(6); // Default to Sunday (Index 6)

  // Initialize mock history data
  // In a real app, this would come from the parent or an API
  const [historyData, setHistoryData] = useState([
    { day: 'Mon', glasses: 4 },
    { day: 'Tue', glasses: 6 },
    { day: 'Wed', glasses: 3 },
    { day: 'Thu', glasses: 8 },
    { day: 'Fri', glasses: 5 },
    { day: 'Sat', glasses: 2 },
    { day: 'Sun', glasses: 0 }, // Placeholder, will sync with props
  ]);

  // Sync "Today" (Sunday/Index 6) with actual props stats
  useEffect(() => {
    const currentGlasses = Math.floor((stats.waterL * 1000) / GLASS_SIZE_ML);
    setHistoryData(prev => {
      const newData = [...prev];
      newData[6] = { ...newData[6], glasses: currentGlasses };
      return newData;
    });
  }, [stats.waterL]);

  // Derived state based on selection
  const selectedDayData = historyData[selectedDayIndex];
  const displayedGlasses = selectedDayData ? selectedDayData.glasses : 0;
  // Use the global target for simplicity, though historical targets might differ
  const targetGlasses = Math.ceil((stats.waterTargetL * 1000) / GLASS_SIZE_ML);
  const progressPercent = Math.min((displayedGlasses / targetGlasses) * 100, 100);
  
  const motivation = getMotivation(displayedGlasses);
  const currentTip = DAILY_TIPS[selectedDayIndex];
  const isToday = selectedDayIndex === 6;

  // Calculator State
  const [calcInputs, setCalcInputs] = useState<HydrationInputs>({
    weight: stats.weightCurrent,
    age: 30,
    gender: 'female',
    activityLevel: 'moderate',
    climate: 'normal'
  });

  // Reminder State
  const [reminderConfig, setReminderConfig] = useState({
    startTime: '09:32',
    endTime: '22:00',
    mode: 'interval' as 'interval' | 'times',
    intervalValue: '1 Hour',
    timesValue: '3 Times',
    scheduleMode: 'time' as 'time' | 'day',
    weeklyTime: '21:30',
    weeklyDay: 'Sunday'
  });

  // --- Actions ---

  const handleAddGlass = () => {
    if (isToday) {
      // Update actual app state
      const amount = GLASS_SIZE_L;
      const newLog: WaterLog = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        amount: amount
      };
      
      const updatedLogs = [...stats.waterLogs, newLog];
      const newTotal = parseFloat((stats.waterL + amount).toFixed(2));

      onUpdate({
        ...stats,
        waterL: newTotal,
        waterLogs: updatedLogs
      });
    } else {
      // Update local history state only
      setHistoryData(prev => {
        const newData = [...prev];
        const newGlasses = newData[selectedDayIndex].glasses + 1;
        newData[selectedDayIndex] = { 
          ...newData[selectedDayIndex], 
          glasses: newGlasses 
        };
        return newData;
      });
    }
  };

  const handleRemoveGlass = () => {
    if (displayedGlasses === 0) return;

    if (isToday) {
      if (stats.waterL < GLASS_SIZE_L) return;

      const sortedLogs = [...stats.waterLogs].sort((a, b) => b.timestamp - a.timestamp);
      const lastLog = sortedLogs[0];
      
      let updatedLogs = stats.waterLogs;
      if (lastLog) {
        updatedLogs = stats.waterLogs.filter(l => l.id !== lastLog.id);
      }
      
      const newTotal = Math.max(0, parseFloat((stats.waterL - GLASS_SIZE_L).toFixed(2)));

      onUpdate({
        ...stats,
        waterL: newTotal,
        waterLogs: updatedLogs
      });
    } else {
      setHistoryData(prev => {
        const newData = [...prev];
        const newGlasses = Math.max(0, newData[selectedDayIndex].glasses - 1);
        newData[selectedDayIndex] = { 
          ...newData[selectedDayIndex], 
          glasses: newGlasses 
        };
        return newData;
      });
    }
  };

  const handleCalcChange = (field: keyof HydrationInputs, value: any) => {
    setCalcInputs(prev => ({ ...prev, [field]: value }));
  };

  const handleApplyCalculation = () => {
    const result = calculateHydrationGoal(calcInputs);
    onUpdate({
      ...stats,
      waterTargetL: result.total_liters
    });
    setView('tracker');
  };

  const saveReminderSettings = () => {
    setView('tracker');
  };

  // --- Views ---

  const renderTracker = () => {
    return (
      <div className="flex flex-col h-full bg-[#F8F9FB] overflow-y-auto no-scrollbar">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-4 bg-white sticky top-0 z-10">
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ArrowLeft size={24} className="text-gray-700" />
          </button>
          <div className="flex items-center gap-1">
            <span className="text-lg font-semibold text-gray-800">
               {isToday ? 'Today' : DAYS[selectedDayIndex]}
            </span>
            <ChevronDown size={16} className="text-gray-800" />
          </div>
          <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <MoreVertical size={24} className="text-gray-700" />
          </button>
        </div>

        {/* Main Control Area */}
        <div className="bg-white pb-8 pt-4 px-6 mb-3 rounded-b-[2rem] shadow-sm">
          {/* Text & Edit */}
          <div className="flex justify-between items-center mb-2">
            <h1 className="text-2xl font-medium text-gray-800">
              <span className="font-bold">{displayedGlasses}</span> of {targetGlasses} Glasses
            </h1>
            <button 
              onClick={() => setView('calculator')}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
            >
              <Pencil size={20} />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="h-1.5 w-full bg-gray-100 rounded-full mb-12 overflow-hidden">
            <div 
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%`, backgroundColor: VIBRANT_BLUE }}
            />
          </div>

          {/* Central Controls */}
          <div className="flex items-center justify-between mb-6 px-4">
            {/* Minus Button */}
            <button 
              onClick={handleRemoveGlass}
              className="w-12 h-12 flex items-center justify-center rounded-full text-white shadow-lg active:scale-90 transition-transform disabled:opacity-50"
              style={{ backgroundColor: VIBRANT_BLUE, boxShadow: '0 10px 15px -3px rgba(0, 153, 255, 0.3)' }}
              disabled={displayedGlasses === 0}
            >
              <Minus size={24} strokeWidth={3} />
            </button>

            {/* Central Circle */}
            <div 
              className="relative w-48 h-48 rounded-full flex items-center justify-center overflow-hidden border-4 border-white shadow-inner"
              style={{ backgroundColor: VIBRANT_BG }}
            >
               {/* Water Level Animation */}
               <div 
                 className="absolute bottom-0 left-0 right-0 transition-all duration-700 ease-out opacity-30"
                 style={{ height: `${Math.min(progressPercent, 100)}%`, backgroundColor: VIBRANT_LIGHT }}
               />
               
               {/* Inner White Circle */}
               <div className="w-24 h-24 bg-white/60 rounded-full flex items-center justify-center backdrop-blur-sm shadow-sm z-10">
                  {/* Glass Icon */}
                  <div className="relative">
                    <div className="w-8 h-10 border-2 rounded-b-lg border-t-0 opacity-80" style={{ borderColor: '#0288D1' }}></div>
                    <div 
                      className="absolute bottom-0 left-0 right-0 rounded-b-md opacity-90 transition-all duration-500"
                      style={{ height: '60%', backgroundColor: VIBRANT_BLUE }}
                    ></div>
                  </div>
               </div>
            </div>

            {/* Plus Button */}
            <button 
              onClick={handleAddGlass}
              className="w-12 h-12 flex items-center justify-center rounded-full text-white shadow-lg active:scale-90 transition-transform"
              style={{ backgroundColor: VIBRANT_BLUE, boxShadow: '0 10px 15px -3px rgba(0, 153, 255, 0.3)' }}
            >
              <Plus size={24} strokeWidth={3} />
            </button>
          </div>

          {/* Text Feedback */}
          <div className="text-center space-y-2 h-24 flex flex-col justify-center">
            {motivation.heading ? (
              <>
                 <p className="font-bold text-lg animate-in slide-in-from-bottom-1 fade-in duration-300" style={{ color: VIBRANT_BLUE }}>
                   {motivation.heading}
                 </p>
                 <p className="text-sm text-gray-400 font-medium px-8 leading-relaxed animate-in slide-in-from-bottom-2 fade-in duration-500">
                   {motivation.instruction}
                 </p>
              </>
            ) : (
               <p className="text-lg font-medium text-gray-400">Start tracking to see progress!</p>
            )}
          </div>
        </div>

        {/* Reminder Section */}
        <div className="bg-white p-4 mb-3 mx-4 rounded-xl shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
             <span className="font-semibold text-gray-800">Reminder</span>
          </div>
          <button 
            onClick={() => setView('reminder')}
            className="font-bold text-sm hover:bg-sky-50 px-3 py-1 rounded-lg transition-colors"
            style={{ color: VIBRANT_BLUE }}
          >
            EDIT
          </button>
        </div>

        {/* Today's Tip */}
        <div className="bg-white p-6 mb-3 mx-4 rounded-xl shadow-sm space-y-3">
          <h3 className="font-bold text-gray-800 text-sm">
            {isToday ? "Today's Tip" : `${DAYS[selectedDayIndex]}'s Tip`}
          </h3>
          <div className="flex gap-4">
             <div className="flex-shrink-0 w-10 h-14 border-2 border-slate-700 rounded-b-md border-t-0 relative">
               <div className="absolute top-2 bottom-0 left-0 right-0 opacity-50 rounded-b-sm" style={{ backgroundColor: VIBRANT_BG }}></div>
             </div>
             <p className="text-sm text-gray-600 leading-relaxed animate-in fade-in duration-500 key={currentTip}">
               {currentTip}
             </p>
          </div>
        </div>

        {/* Daily Water Intake Chart */}
        <div className="bg-white p-6 mx-4 rounded-xl shadow-sm mb-8">
           <div className="flex justify-between items-center mb-6">
             <h3 className="font-bold text-gray-800">Daily Water Intake</h3>
             <span className="text-xs text-gray-400 font-medium">Last 7 days</span>
           </div>
           
           <div className="h-40 w-full cursor-pointer">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart 
                  data={historyData} 
                  barSize={20}
               >
                  <ReferenceLine y={targetGlasses} stroke="#FCD34D" strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="day" 
                    axisLine={true} 
                    tickLine={false} 
                    tick={{fontSize: 10, fill: '#9CA3AF'}} 
                    dy={10}
                    stroke="#E5E7EB"
                  />
                  <Tooltip 
                    cursor={{fill: 'transparent'}}
                    contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                    labelStyle={{ color: '#6B7280' }}
                  />
                  <Bar 
                    dataKey="glasses" 
                    radius={[4, 4, 0, 0]} 
                    onClick={(data, index) => setSelectedDayIndex(index)}
                  >
                    {historyData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={index === selectedDayIndex ? VIBRANT_BLUE : '#E0F2FE'} 
                        className="cursor-pointer transition-all duration-300 hover:opacity-80"
                      />
                    ))}
                  </Bar>
               </BarChart>
             </ResponsiveContainer>
           </div>
        </div>

      </div>
    );
  };

  const renderReminderSettings = () => {
    return (
      <div className="flex flex-col h-full bg-white">
        {/* Header */}
        <div className="flex items-center gap-4 px-4 py-4 border-b border-gray-100">
          <button 
            onClick={() => setView('tracker')}
            className="p-2 -ml-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft size={24} className="text-gray-900" />
          </button>
          <span className="text-xl font-medium text-gray-900">Drink Water Reminder</span>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="mb-8">
            <h2 className="text-base font-normal text-gray-800 mb-2">Get reminded to drink water</h2>
            <p className="text-sm text-gray-400 font-light leading-relaxed">
              Water reminders help you meet your hydration goal of a minimum of 10 glasses a day.
            </p>
          </div>

          {/* Time Range */}
          <div className="flex items-center text-lg text-gray-900 font-normal mb-8">
            <span className="mr-2 text-gray-500">From</span>
            <input 
              type="time"
              value={reminderConfig.startTime}
              onChange={(e) => setReminderConfig({...reminderConfig, startTime: e.target.value})}
              className="font-medium text-black bg-gray-50 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all cursor-pointer hover:bg-gray-100"
            />
            <span className="mx-2 text-gray-500">to</span>
            <input 
              type="time"
              value={reminderConfig.endTime}
              onChange={(e) => setReminderConfig({...reminderConfig, endTime: e.target.value})}
              className="font-medium text-black bg-gray-50 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all cursor-pointer hover:bg-gray-100"
            />
          </div>

          <div className="border-b border-gray-100 mb-8"></div>

          {/* Frequency Options */}
          <div className="space-y-6 mb-8">
            {/* Option 1 */}
            <div 
              className="flex items-center justify-between cursor-pointer"
              onClick={() => setReminderConfig({...reminderConfig, mode: 'interval'})}
            >
              <div className="flex items-center gap-4">
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                  reminderConfig.mode === 'interval' ? 'border-lime-500' : 'border-gray-300'
                }`}>
                  {reminderConfig.mode === 'interval' && (
                    <div className="w-3 h-3 bg-lime-500 rounded-full"></div>
                  )}
                </div>
                <span className={`text-base font-light ${reminderConfig.mode === 'interval' ? 'text-gray-900' : 'text-gray-400'}`}>
                  Remind me every
                </span>
              </div>
              <span className="text-gray-500 font-medium">1 Hour</span>
            </div>

            {/* Option 2 */}
            <div 
              className="flex items-center justify-between cursor-pointer"
              onClick={() => setReminderConfig({...reminderConfig, mode: 'times'})}
            >
              <div className="flex items-center gap-4">
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                  reminderConfig.mode === 'times' ? 'border-lime-500' : 'border-gray-300'
                }`}>
                  {reminderConfig.mode === 'times' && (
                    <div className="w-3 h-3 bg-lime-500 rounded-full"></div>
                  )}
                </div>
                <span className={`text-base font-light ${reminderConfig.mode === 'times' ? 'text-gray-900' : 'text-gray-400'}`}>
                  Remind me
                </span>
              </div>
              <span className="text-gray-500 font-medium">3 Times</span>
            </div>
          </div>

          <div className="border-b border-gray-100 mb-8"></div>

          {/* Weekly Schedule Options */}
          <div className="space-y-6">
             {/* Schedule Option 1 */}
             <div 
              className="flex items-center justify-between cursor-pointer"
              onClick={() => setReminderConfig({...reminderConfig, scheduleMode: 'time'})}
            >
              <div className="flex items-center gap-4">
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                  reminderConfig.scheduleMode === 'time' ? 'border-lime-500' : 'border-gray-300'
                }`}>
                  {reminderConfig.scheduleMode === 'time' && (
                    <div className="w-3 h-3 bg-lime-500 rounded-full"></div>
                  )}
                </div>
                <span className={`text-base font-light ${reminderConfig.scheduleMode === 'time' ? 'text-gray-900' : 'text-gray-400'}`}>
                  Remind me every week on
                </span>
              </div>
              <span className="text-black font-medium text-sm">09:30 PM</span>
            </div>

            {/* Schedule Option 2 */}
            <div 
              className="flex items-center justify-between cursor-pointer"
              onClick={() => setReminderConfig({...reminderConfig, scheduleMode: 'day'})}
            >
              <div className="flex items-center gap-4">
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                  reminderConfig.scheduleMode === 'day' ? 'border-lime-500' : 'border-gray-300'
                }`}>
                  {reminderConfig.scheduleMode === 'day' && (
                    <div className="w-3 h-3 bg-lime-500 rounded-full"></div>
                  )}
                </div>
                <span className={`text-base font-light ${reminderConfig.scheduleMode === 'day' ? 'text-gray-900' : 'text-gray-400'}`}>
                  Remind me every week on
                </span>
              </div>
              <span className="text-gray-500 font-medium text-sm">Sunday</span>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-gray-100">
          <button 
            onClick={saveReminderSettings}
            className="w-full bg-black text-white font-bold text-sm tracking-wide uppercase py-4 rounded-none hover:bg-gray-900 transition-colors"
          >
            SAVE
          </button>
        </div>
      </div>
    );
  };

  const renderCalculator = () => {
    const activityOptions = [
      { id: 'sedentary', label: 'Sedentary', desc: 'Little/no exercise' },
      { id: 'moderate', label: 'Moderate', desc: '30–60 min workout' },
      { id: 'intense', label: 'Intense', desc: '60+ min heavy training' }
    ] as const;

    return (
      <div className="flex flex-col h-full bg-[#F8F9FB] overflow-y-auto no-scrollbar">
        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-4 bg-white border-b border-gray-100 sticky top-0 z-10">
          <button 
            onClick={() => setView('tracker')}
            className="p-2 -ml-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft size={24} className="text-gray-700" />
          </button>
          <span className="text-lg font-bold text-gray-900">Set Personal Goal</span>
        </div>

        <div className="p-6 space-y-6">
          <div 
            className="p-4 rounded-xl text-sm leading-relaxed"
            style={{ backgroundColor: VIBRANT_BG, color: '#01579B' }}
          >
            Adjust your metrics below to recalculate your daily water target based on standard health recommendations.
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-1">
              <label className="text-xs text-gray-500 font-bold uppercase tracking-wider block mb-1.5 ml-1">Age</label>
              <input 
                type="number" 
                value={calcInputs.age}
                onChange={(e) => handleCalcChange('age', parseInt(e.target.value) || 0)}
                className="w-full p-4 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-sky-500 outline-none font-bold text-gray-800"
              />
            </div>
            <div className="col-span-1">
              <label className="text-xs text-gray-500 font-bold uppercase tracking-wider block mb-1.5 ml-1">Gender</label>
              <select 
                value={calcInputs.gender}
                onChange={(e) => handleCalcChange('gender', e.target.value)}
                className="w-full p-4 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-sky-500 outline-none font-bold text-gray-800 appearance-none"
              >
                <option value="female">Female</option>
                <option value="male">Male</option>
              </select>
            </div>

            <div className="col-span-2">
              <label className="text-xs text-gray-500 font-bold uppercase tracking-wider block mb-1.5 ml-1">Weight (kg)</label>
              <input 
                type="number"
                value={calcInputs.weight}
                onChange={(e) => handleCalcChange('weight', parseFloat(e.target.value) || 0)}
                className="w-full p-4 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-sky-500 outline-none font-bold text-gray-800"
              />
            </div>

            <div className="col-span-2">
              <label className="text-xs text-gray-500 font-bold uppercase tracking-wider block mb-2 ml-1">Activity Level</label>
              <div className="flex flex-col space-y-3">
                {activityOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleCalcChange('activityLevel', option.id)}
                    className={`relative w-full flex items-center justify-between p-4 rounded-2xl border-2 transition-all duration-200 text-left ${
                      calcInputs.activityLevel === option.id
                        ? 'bg-sky-50 z-10'
                        : 'bg-white border-gray-100 hover:border-sky-100'
                    }`}
                    style={calcInputs.activityLevel === option.id ? { borderColor: VIBRANT_BLUE, backgroundColor: VIBRANT_BG } : {}}
                  >
                    <div className="flex flex-col items-start">
                      <span 
                        className="text-sm font-bold"
                        style={{ color: calcInputs.activityLevel === option.id ? '#0277BD' : '#374151' }}
                      >
                        {option.label}
                      </span>
                      <span className="text-xs text-gray-400 font-medium mt-0.5">{option.desc}</span>
                    </div>
                    {calcInputs.activityLevel === option.id && (
                      <div 
                        className="flex items-center justify-center w-6 h-6 rounded-full text-white shadow-sm"
                        style={{ backgroundColor: VIBRANT_BLUE }}
                      >
                        <Check size={14} strokeWidth={3} />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="col-span-2">
              <label className="text-xs text-gray-500 font-bold uppercase tracking-wider block mb-1.5 ml-1">Climate</label>
              <select 
                value={calcInputs.climate}
                onChange={(e) => handleCalcChange('climate', e.target.value)}
                className="w-full p-4 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-sky-500 outline-none font-bold text-gray-800"
              >
                <option value="normal">Normal</option>
                <option value="hot-humid">Hot & Humid</option>
              </select>
            </div>
          </div>

          <button 
            type="button"
            onClick={handleApplyCalculation}
            className="w-full py-4 mt-4 text-white font-bold rounded-2xl shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            style={{ backgroundColor: VIBRANT_BLUE, boxShadow: '0 10px 15px -3px rgba(0, 153, 255, 0.3)' }}
          >
            <Calculator size={20} />
            Save & Update Target
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-white z-50 animate-in slide-in-from-bottom-5 duration-300">
      {view === 'tracker' && renderTracker()}
      {view === 'reminder' && renderReminderSettings()}
      {view === 'calculator' && renderCalculator()}
    </div>
  );
};

export default WaterDetailModal;