export interface HydrationInputs {
  weight: number;
  age: number;
  gender: 'male' | 'female';
  activityLevel: 'sedentary' | 'moderate' | 'intense';
  climate: 'normal' | 'hot-humid';
}

export interface HydrationResult {
  total_ml: number;
  total_liters: number;
  breakdown: {
    base_ml: number;
    activity_ml: number;
    climate_ml: number;
  };
  disclaimer: string;
}

export const calculateHydrationGoal = (inputs: HydrationInputs): HydrationResult => {
  const { weight, age, gender, activityLevel, climate } = inputs;

  // 1) Age-based multiplier
  // 14–30 -> 35 ml/kg
  // 31–55 -> 32 ml/kg
  // 56+   -> 30 ml/kg
  let ageMultiplier = 35;
  if (age >= 14 && age <= 30) ageMultiplier = 35;
  else if (age >= 31 && age <= 55) ageMultiplier = 32;
  else if (age >= 56) ageMultiplier = 30;

  let base = weight * ageMultiplier;

  // 2) Gender adjustment
  // Male -> Base * 1.05
  // Female -> No change
  if (gender === 'male') {
    base = base * 1.05;
  }

  // 3) Activity addition
  // Sedentary (Little/no exercise) -> +0 ml
  // Moderate (30–60 min workout) -> +500 ml
  // Intense (60+ min heavy training) -> +1000 ml
  let activityAdd = 0;
  if (activityLevel === 'moderate') {
    activityAdd = 500;
  } else if (activityLevel === 'intense') {
    activityAdd = 1000;
  }

  // 4) Climate adjustment
  // Hot-humid -> +750 ml
  // Normal -> +0
  let climateAdd = 0;
  if (climate === 'hot-humid') {
    climateAdd = 750;
  }

  // Total before caps
  let total = base + activityAdd + climateAdd;

  // 5) Apply safety caps
  // Minimum 1500 ml
  // Maximum 6000 ml
  if (total < 1500) total = 1500;
  if (total > 6000) total = 6000;

  // 6) Round final value to nearest 100 ml
  total = Math.round(total / 100) * 100;

  const total_liters = parseFloat((total / 1000).toFixed(1));

  return {
    total_ml: total,
    total_liters,
    breakdown: {
      base_ml: Math.round(base),
      activity_ml: activityAdd,
      climate_ml: climateAdd
    },
    disclaimer: "Hydration needs vary by individual health conditions."
  };
};