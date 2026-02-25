import React, { useState } from 'react';
import { X, Calculator, ChevronRight, Info, CheckCircle2, ArrowLeft } from 'lucide-react';
import { calculateProtein, ProteinInputs, ProteinResult } from '../services/proteinService';

interface Props {
  onClose: () => void;
}

const ProteinCalculatorModal: React.FC<Props> = ({ onClose }) => {
  const [step, setStep] = useState<'input' | 'result'>('input');
  const [result, setResult] = useState<ProteinResult | null>(null);
  
  const [inputs, setInputs] = useState<ProteinInputs>({
    age: 30,
    gender: 'female',
    weight: 70,
    height: 170,
    activityLevel: 'moderate',
    goal: 'maintenance',
    trainingType: undefined,
    bodyFat: undefined,
    isPregnant: false,
    isLactating: false,
    isInjured: false
  });

  const handleChange = (field: keyof ProteinInputs, value: any) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  const handleCalculate = () => {
    const res = calculateProtein(inputs);
    setResult(res);
    setStep('result');
  };

  return (
    <div className="fixed inset-0 bg-[#F8F9FB] z-50 flex flex-col animate-in slide-in-from-bottom-5 duration-300">
        
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <button 
            onClick={onClose} 
            className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft size={24} className="text-gray-700" />
          </button>
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg">
               <Calculator size={18} />
            </div>
            <h2 className="text-lg font-bold text-gray-900">Protein Calculator</h2>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 no-scrollbar pb-32">
        
        {step === 'input' ? (
          <div className="space-y-6">
            {/* Mandatory Section */}
            <section className="bg-white p-5 rounded-3xl shadow-sm space-y-4">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Mandatory Details</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Age (years)</label>
                  <input 
                    type="number" 
                    value={inputs.age}
                    onChange={(e) => handleChange('age', parseInt(e.target.value))}
                    className="w-full p-3 bg-gray-50 rounded-xl border-2 border-transparent focus:border-emerald-500 focus:bg-white transition-all outline-none font-bold text-gray-800"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Sex</label>
                  <div className="flex bg-gray-50 rounded-xl p-1">
                    {['male', 'female'].map(g => (
                      <button
                        key={g}
                        onClick={() => handleChange('gender', g)}
                        className={`flex-1 py-2 rounded-lg text-sm font-bold capitalize transition-all ${
                          inputs.gender === g ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-400'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Weight (kg)</label>
                  <input 
                    type="number" 
                    value={inputs.weight}
                    onChange={(e) => handleChange('weight', parseFloat(e.target.value))}
                    className="w-full p-3 bg-gray-50 rounded-xl border-2 border-transparent focus:border-emerald-500 focus:bg-white transition-all outline-none font-bold text-gray-800"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Height (cm)</label>
                  <input 
                    type="number" 
                    value={inputs.height}
                    onChange={(e) => handleChange('height', parseFloat(e.target.value))}
                    className="w-full p-3 bg-gray-50 rounded-xl border-2 border-transparent focus:border-emerald-500 focus:bg-white transition-all outline-none font-bold text-gray-800"
                  />
                </div>
              </div>

              <div>
                 <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Activity Level</label>
                 <select 
                    value={inputs.activityLevel}
                    onChange={(e) => handleChange('activityLevel', e.target.value)}
                    className="w-full p-3 bg-gray-50 rounded-xl border-2 border-transparent focus:border-emerald-500 focus:bg-white transition-all outline-none font-medium text-gray-800 appearance-none"
                 >
                   <option value="sedentary">Sedentary (Little to no exercise)</option>
                   <option value="light">Light (1-3 days training)</option>
                   <option value="moderate">Moderate (3-5 days training)</option>
                   <option value="high">High (6-7 days training)</option>
                   <option value="athlete">Athlete (2x sessions/day)</option>
                 </select>
              </div>

              <div>
                 <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Primary Goal</label>
                 <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'fat_loss', label: 'Fat Loss' },
                      { id: 'maintenance', label: 'Maintain' },
                      { id: 'muscle_gain', label: 'Gain Muscle' }
                    ].map(g => (
                       <button
                         key={g.id}
                         onClick={() => handleChange('goal', g.id)}
                         className={`py-3 rounded-xl text-xs font-bold transition-all border-2 ${
                           inputs.goal === g.id 
                             ? 'bg-emerald-50 border-emerald-500 text-emerald-700' 
                             : 'bg-gray-50 border-transparent text-gray-500 hover:bg-gray-100'
                         }`}
                       >
                         {g.label}
                       </button>
                    ))}
                 </div>
              </div>
            </section>

            {/* Optional Section */}
            <section className="bg-white p-5 rounded-3xl shadow-sm space-y-4">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Optional (Refines Result)</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Body Fat %</label>
                  <input 
                    type="number" 
                    placeholder="Optional"
                    value={inputs.bodyFat || ''}
                    onChange={(e) => handleChange('bodyFat', e.target.value ? parseFloat(e.target.value) : undefined)}
                    className="w-full p-3 bg-gray-50 rounded-xl border-2 border-transparent focus:border-emerald-500 focus:bg-white transition-all outline-none font-medium text-gray-800 placeholder:text-gray-300"
                  />
                </div>
                 <div>
                  <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Training Type</label>
                  <select 
                    value={inputs.trainingType || ''}
                    onChange={(e) => handleChange('trainingType', e.target.value || undefined)}
                    className="w-full p-3 bg-gray-50 rounded-xl border-2 border-transparent focus:border-emerald-500 focus:bg-white transition-all outline-none font-medium text-gray-800 appearance-none"
                  >
                    <option value="">None / Unspecified</option>
                    <option value="strength">Strength / Hypertrophy</option>
                    <option value="endurance">Endurance / Cardio</option>
                    <option value="mixed">Mixed</option>
                  </select>
                </div>
              </div>

              {inputs.gender === 'female' && (
                <div className="flex gap-4 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${inputs.isPregnant ? 'bg-emerald-500 border-emerald-500' : 'border-gray-300'}`}>
                       {inputs.isPregnant && <CheckCircle2 size={14} className="text-white" />}
                    </div>
                    <input type="checkbox" className="hidden" checked={inputs.isPregnant || false} onChange={e => handleChange('isPregnant', e.target.checked)} />
                    <span className="text-sm text-gray-700 font-medium">Pregnant</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${inputs.isLactating ? 'bg-emerald-500 border-emerald-500' : 'border-gray-300'}`}>
                       {inputs.isLactating && <CheckCircle2 size={14} className="text-white" />}
                    </div>
                    <input type="checkbox" className="hidden" checked={inputs.isLactating || false} onChange={e => handleChange('isLactating', e.target.checked)} />
                    <span className="text-sm text-gray-700 font-medium">Lactating</span>
                  </label>
                </div>
              )}

               <div className="pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${inputs.isInjured ? 'bg-emerald-500 border-emerald-500' : 'border-gray-300'}`}>
                       {inputs.isInjured && <CheckCircle2 size={14} className="text-white" />}
                    </div>
                    <input type="checkbox" className="hidden" checked={inputs.isInjured || false} onChange={e => handleChange('isInjured', e.target.checked)} />
                    <span className="text-sm text-gray-700 font-medium">Recovering from Injury?</span>
                  </label>
               </div>

            </section>
          </div>
        ) : (
          <div className="space-y-6 animate-in slide-in-from-right-10 duration-300">
            {/* Result Card */}
            <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                 <Calculator size={120} />
              </div>
              
              <p className="text-emerald-100 font-medium mb-1">Daily Protein Target</p>
              <div className="flex items-baseline gap-2 mb-4">
                <h1 className="text-5xl font-bold tracking-tight">{result?.grams}</h1>
                <span className="text-2xl font-medium opacity-80">grams</span>
              </div>
              
              <div className="flex flex-wrap gap-2">
                <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-lg text-sm font-medium">
                  <span>Based on {result?.multiplier} g/kg bodyweight</span>
                </div>
                 <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-lg text-sm font-medium">
                  <span>~{result?.calories} kcal</span>
                </div>
              </div>
            </div>

            {/* Breakdown */}
            <div className="bg-white rounded-3xl p-6 shadow-sm">
               <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                 <Info size={16} className="text-emerald-500" />
                 Calculation Breakdown
               </h3>
               <div className="space-y-3">
                  {result?.calculationLog.map((log, idx) => (
                    <div key={idx} className="flex items-start gap-3 text-sm">
                       <div className="w-1.5 h-1.5 rounded-full bg-emerald-200 mt-1.5 flex-shrink-0" />
                       <p className="text-gray-600 leading-relaxed">{log}</p>
                    </div>
                  ))}
               </div>
            </div>

            {/* Disclaimer */}
            <p className="text-xs text-gray-400 text-center px-4 leading-relaxed">
              Individual needs vary based on genetics and body composition. Track your progress and adjust accordingly. This is not medical advice.
            </p>

            <button 
              onClick={() => setStep('input')}
              className="w-full py-4 text-emerald-600 font-bold bg-emerald-50 hover:bg-emerald-100 rounded-2xl transition-colors"
            >
              Recalculate
            </button>
          </div>
        )}

      </div>

      {/* Footer Action */}
      {step === 'input' && (
        <div className="p-4 bg-white border-t border-gray-100 z-10 sticky bottom-0">
          <button 
            onClick={handleCalculate}
            className="w-full py-4 bg-emerald-600 text-white font-bold rounded-2xl shadow-lg hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            Calculate Needs
            <ChevronRight size={20} />
          </button>
        </div>
      )}
    </div>
  );
};

export default ProteinCalculatorModal;