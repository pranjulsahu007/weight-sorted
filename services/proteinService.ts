import { DailyStats } from '../types';

export interface ProteinInputs {
  age: number;
  gender: 'male' | 'female';
  weight: number; // kg
  height: number; // cm
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'high' | 'athlete';
  goal: 'fat_loss' | 'maintenance' | 'muscle_gain';
  bodyFat?: number; // percentage
  trainingType?: 'strength' | 'endurance' | 'mixed';
  isPregnant?: boolean;
  isLactating?: boolean;
  isInjured?: boolean;
}

export interface ProteinResult {
  grams: number;
  multiplier: number; // g/kg
  leanBodyMass: number;
  calculationLog: string[];
  calories: number;
}

export const calculateProtein = (inputs: ProteinInputs): ProteinResult => {
  const log: string[] = [];
  let { 
    age, gender, weight, height, activityLevel, goal, 
    bodyFat, trainingType, isPregnant, isLactating, isInjured 
  } = inputs;

  // STEP 1: Validate & Clamp Inputs
  age = Math.max(15, Math.min(80, age));
  weight = Math.max(35, Math.min(200, weight));
  height = Math.max(130, Math.min(220, height));
  if (bodyFat !== undefined) bodyFat = Math.max(5, Math.min(50, bodyFat));

  // STEP 2: Determine Weight Basis for Calculation
  const heightM = height / 100;
  const bmi = weight / (heightM * heightM);
  
  let estimatedBF = bodyFat;
  
  if (estimatedBF === undefined) {
    // Estimate via Deurenberg equation
    // BF% = (1.2 × BMI) + (0.23 × Age) − (10.8 × Sex) − 5.4
    // Sex = 1 (male), 0 (female)
    const sexVal = gender === 'male' ? 1 : 0;
    estimatedBF = (1.2 * bmi) + (0.23 * age) - (10.8 * sexVal) - 5.4;
    
    // Clamp result
    if (gender === 'male') {
      estimatedBF = Math.max(10, Math.min(40, estimatedBF));
    } else {
      estimatedBF = Math.max(18, Math.min(45, estimatedBF));
    }
    log.push(`Estimated BF% (Deurenberg): ${estimatedBF.toFixed(1)}% (BMI: ${bmi.toFixed(1)})`);
  } else {
    log.push(`User Provided BF%: ${estimatedBF}%`);
  }

  // Calculate Lean Body Mass (LBM)
  const lbm = weight * (1 - (estimatedBF / 100));
  
  // Adjusted Body Weight (ABW) Logic
  // Rule: If BF% > 20% (men) or > 30% (women), use ABW
  const bfThreshold = gender === 'male' ? 20 : 30;
  let effectiveWeight = weight;

  if (estimatedBF > bfThreshold) {
    // ABW = LBM + 0.4 × (Total Weight − LBM)
    const fatMass = weight - lbm;
    effectiveWeight = lbm + (0.4 * fatMass);
    log.push(`BF% > ${bfThreshold}%. Using Adjusted Body Weight: ${effectiveWeight.toFixed(1)} kg`);
  } else {
    log.push(`Normal BF%. Using Total Body Weight: ${weight} kg`);
  }

  // STEP 3: Base Multiplier
  let baseMultiplier = 1.1; // Sedentary default
  
  // Using midpoints of ranges provided
  switch (activityLevel) {
    case 'sedentary': baseMultiplier = 1.1; break; // 1.0–1.2
    case 'light': baseMultiplier = 1.3; break; // 1.2–1.4
    case 'moderate': baseMultiplier = 1.5; break; // 1.4–1.6
    case 'high': baseMultiplier = 1.7; break; // 1.6–1.8
    case 'athlete': baseMultiplier = 2.0; break; // 1.8–2.2
  }

  // Age Adjustment (Sarcopenia protection)
  if (age >= 50 && baseMultiplier < 1.3) {
    baseMultiplier = 1.3;
    log.push(`Age ${age} Adjustment: Min base increased to 1.3 g/kg`);
  } else {
    log.push(`Base Multiplier (${activityLevel}): ${baseMultiplier} g/kg`);
  }

  let currentMultiplier = baseMultiplier;

  // STEP 4: Goal Adjustment
  if (goal === 'fat_loss') {
    currentMultiplier += 0.5; // Midpoint of +0.4 to +0.6
    log.push(`Goal (Fat Loss): +0.5 g/kg`);
  } else if (goal === 'muscle_gain') {
    currentMultiplier += 0.4; // Midpoint of +0.3 to +0.5
    log.push(`Goal (Muscle Gain): +0.4 g/kg`);
  } else {
    currentMultiplier += 0.1; // Midpoint of +0 to +0.2
    log.push(`Goal (Maintenance): +0.1 g/kg`);
  }

  // STEP 5: Training Type Adjustment
  if (trainingType === 'strength') {
    currentMultiplier += 0.3; // Midpoint of +0.2 to +0.4
    log.push(`Training (Strength): +0.3 g/kg`);
  } else if (trainingType === 'endurance') {
    currentMultiplier += 0.15; // Midpoint of +0.1 to +0.2
    log.push(`Training (Endurance): +0.15 g/kg`);
  } else if (trainingType === 'mixed') {
    currentMultiplier += 0.2; // Midpoint of +0.15 to +0.3
    log.push(`Training (Mixed): +0.2 g/kg`);
  }

  // STEP 6: Special Conditions (Multiplier adjustments)
  if (isInjured) {
    currentMultiplier += 0.35; // Midpoint of +0.3 to +0.4
    log.push(`Injury Recovery: +0.35 g/kg`);
  }

  // STEP 7: Apply Caps (Safety)
  if (currentMultiplier < 1.0) {
    currentMultiplier = 1.0;
    log.push(`Safety Floor: Raised to 1.0 g/kg`);
  } else if (currentMultiplier > 2.7) {
    currentMultiplier = 2.7;
    log.push(`Safety Ceiling: Capped at 2.7 g/kg`);
  }

  // Calculate Grams
  let totalGrams = effectiveWeight * currentMultiplier;

  // Fixed Amount Additions (Pregnancy/Lactation)
  if (gender === 'female') {
    if (isPregnant) {
      totalGrams += 25;
      log.push(`Pregnancy: +25g (fixed)`);
    }
    if (isLactating) {
      totalGrams += 30;
      log.push(`Lactation: +30g (fixed)`);
    }
  }

  // Round to nearest 5g
  totalGrams = Math.round(totalGrams / 5) * 5;

  return {
    grams: totalGrams,
    multiplier: parseFloat(currentMultiplier.toFixed(2)),
    leanBodyMass: parseFloat(lbm.toFixed(1)),
    calculationLog: log,
    calories: totalGrams * 4
  };
};