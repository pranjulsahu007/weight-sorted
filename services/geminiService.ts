import { DailyStats, DailySummaryData, MetricEvaluation } from "../types";

// --- Rule-Based Logic Helpers ---

export const evaluateWater = (data: number, target: number): MetricEvaluation => {
  const base = {
    id: 'water',
    label: 'Water',
    valueDisplay: `${data} L`,
    icon: 'water' as const,
  };

  if (target === 0) return { ...base, status: 'neutral', color: 'gray', percentage: 0, message: "No daily water target set." };
  
  // NO_DATA / TRACKED_ZERO
  if (data === 0) {
    return { ...base, status: 'neutral', color: 'gray', percentage: 0, message: "No water intake was logged today, so hydration levels couldn’t be assessed." };
  }
  
  const pct = (data / target) * 100;
  
  // VERY_LOW
  if (pct < 50) {
    return { ...base, status: 'danger', color: 'rose', percentage: pct, message: `You consumed only ${data} L, which is far below your daily water goal.` };
  }
  // LOW
  if (pct < 100) {
    return { ...base, status: 'warning', color: 'amber', percentage: pct, message: `You reached ${Math.round(pct)}% of your water goal today—close, but still short.` };
  }
  // GOOD
  if (pct <= 120) {
    return { ...base, status: 'success', color: 'emerald', percentage: pct, message: `You met your water goal today with ${data} L, keeping hydration on track.` };
  }
  // HIGH
  if (pct <= 200) {
    return { ...base, status: 'success', color: 'emerald', percentage: pct, message: `You exceeded your water goal today with ${data} L, which is generally fine.` };
  }
  // EXCESSIVE
  return { ...base, status: 'warning', color: 'amber', percentage: pct, message: `Water intake crossed ${data} L, which is unusually high and may reflect logging errors.` };
};

export const evaluateSteps = (data: number, target: number, isRest: boolean = false): MetricEvaluation => {
  const base = {
    id: 'steps',
    label: 'Steps',
    valueDisplay: `${data.toLocaleString()}`,
    icon: 'footprints' as const,
  };

  // REST_DAY
  if (isRest) {
    return { ...base, status: 'neutral', color: 'blue', percentage: 0, message: "Today was marked as a rest day, so step counts weren’t treated as a goal." };
  }
  // TARGET_MISSING
  if (target === 0) return { ...base, status: 'neutral', color: 'gray', percentage: 0, message: "No step goal configured." };

  // ZERO / NO_DATA (Assuming 0 is no data/zero)
  if (data === 0) {
    return { ...base, status: 'neutral', color: 'gray', percentage: 0, message: "No steps were recorded today, which often reflects an intentional rest day." };
  }

  const pct = (data / target) * 100;

  // VERY_LOW
  if (pct <= 50) {
    return { ...base, status: 'danger', color: 'rose', percentage: pct, message: `You completed ${data.toLocaleString()} steps, indicating very limited movement today.` };
  }
  // LOW
  if (pct < 100) {
    return { ...base, status: 'warning', color: 'amber', percentage: pct, message: `You reached ${Math.round(pct)}% of your step goal, showing some movement but falling short.` };
  }
  // GOOD
  if (pct <= 150) {
    return { ...base, status: 'success', color: 'emerald', percentage: pct, message: `You hit your step goal today with ${data.toLocaleString()} steps, meeting your activity target.` };
  }
  // EXCELLENT
  return { ...base, status: 'success', color: 'emerald', percentage: pct, message: `You exceeded your step goal with ${data.toLocaleString()} steps, reflecting exceptional activity.` };
};

export const evaluateActiveCalories = (data: number, target: number, isRest: boolean = false): MetricEvaluation => {
  const base = {
    id: 'active_cals',
    label: 'Active Cal',
    valueDisplay: `${data} kcal`,
    icon: 'flame' as const,
  };

  // REST_DAY
  if (isRest) {
    return { ...base, status: 'neutral', color: 'blue', percentage: 0, message: "You designated today as a rest day, and activity output wasn’t judged against goals." };
  }
  // TARGET_MISSING
  if (target === 0) return { ...base, status: 'neutral', color: 'gray', percentage: 0, message: "No active calorie goal set." };

  // ZERO / NO_DATA
  if (data === 0) {
    return { ...base, status: 'neutral', color: 'gray', percentage: 0, message: "No active calories were captured today, suggesting a fully inactive or untracked day." };
  }

  const pct = (data / target) * 100;

  // VERY_LOW
  if (pct <= 50) {
    return { ...base, status: 'danger', color: 'rose', percentage: pct, message: `You burned ${data} kcal, reflecting very light physical effort today.` };
  }
  // LOW
  if (pct < 100) {
    return { ...base, status: 'warning', color: 'amber', percentage: pct, message: `You reached ${Math.round(pct)}% of your active calorie goal.` };
  }
  // GOOD
  if (pct <= 150) {
    return { ...base, status: 'success', color: 'emerald', percentage: pct, message: `You met your active calorie goal with ${data} kcal, hitting the planned effort level.` };
  }
  // EXCELLENT
  return { ...base, status: 'success', color: 'emerald', percentage: pct, message: `You exceeded your active calorie goal with ${data} kcal, showing high-intensity or long-duration effort.` };
};

export const evaluateCalorieIntake = (data: number, target: number, isFasting: boolean = false): MetricEvaluation => {
  const base = {
    id: 'calories_in',
    label: 'Intake',
    valueDisplay: `${data} kcal`,
    icon: 'utensils' as const,
  };

  // FASTING
  if (isFasting) {
    return { ...base, status: 'neutral', color: 'blue', percentage: 0, message: "Today was explicitly logged as a fasting day, so calorie intake wasn’t evaluated against targets." };
  }
  // TARGET_MISSING
  if (target === 0) return { ...base, status: 'neutral', color: 'gray', percentage: 0, message: "No calorie goal set." };

  // NO_DATA / ZERO (Mapping 0 to 'No food logged' as it's the safest assumption for 0)
  if (data === 0) {
    return { ...base, status: 'neutral', color: 'gray', percentage: 0, message: "No food was logged today, so calorie intake couldn’t be assessed." };
  }

  const pct = (data / target) * 100;

  // VERY_LOW
  if (pct < 80) {
    return { ...base, status: 'danger', color: 'rose', percentage: pct, message: `You consumed ${data} kcal, which is well below your daily calorie target.` };
  }
  // LOW
  if (pct < 90) {
    return { ...base, status: 'warning', color: 'amber', percentage: pct, message: `You reached about ${Math.round(pct)}% of your calorie goal, slightly under the ideal range.` };
  }
  // GOOD
  if (pct <= 110) {
    return { ...base, status: 'success', color: 'emerald', percentage: pct, message: `You stayed within the ideal calorie range today at ${data} kcal.` };
  }
  // HIGH
  if (pct <= 130) {
    return { ...base, status: 'warning', color: 'amber', percentage: pct, message: `You exceeded your calorie target with ${data} kcal, just above the planned range.` };
  }
  // VERY_HIGH
  if (pct <= 200) {
    return { ...base, status: 'danger', color: 'rose', percentage: pct, message: `You consumed ${data} kcal, which is significantly above your daily target.` };
  }
  // EXCESSIVE
  return { ...base, status: 'danger', color: 'rose', percentage: pct, message: `Intake crossed ${data} kcal, indicating an extreme calorie surplus.` };
};

export const evaluateSleep = (hours: number, minutes: number, target: number): MetricEvaluation => {
  const totalHours = hours + (minutes / 60);
  const hDisplay = totalHours % 1 === 0 ? totalHours.toString() : totalHours.toFixed(1);
  
  const base = {
    id: 'sleep',
    label: 'Sleep',
    valueDisplay: `${hours}h ${minutes}m`,
    icon: 'moon' as const,
  };

  // TARGET_MISSING
  if (target === 0) return { ...base, status: 'neutral', color: 'gray', percentage: 0, message: "No sleep goal set." };

  // NO_DATA / ZERO (0 hours)
  if (totalHours === 0) {
    return { ...base, status: 'neutral', color: 'gray', percentage: 0, message: "0 hours of sleep were logged, which may reflect an all-nighter or a logging issue." };
  }

  const pct = (totalHours / target) * 100;

  // VERY_LOW
  if (totalHours < 4) {
    return { ...base, status: 'danger', color: 'rose', percentage: pct, message: `You slept ${hDisplay} hours, which is severely below recommended levels.` };
  }
  // LOW
  if (totalHours < 6) {
    return { ...base, status: 'warning', color: 'amber', percentage: pct, message: `You got ${hDisplay} hours of sleep, falling short of ideal rest.` };
  }
  // MODERATE
  if (totalHours < 7) {
    return { ...base, status: 'warning', color: 'amber', percentage: pct, message: `You slept ${hDisplay} hours, slightly below the optimal range.` };
  }
  // GOOD
  if (totalHours <= 9) {
    return { ...base, status: 'success', color: 'emerald', percentage: pct, message: `You got ${hDisplay} hours of sleep, right within the optimal range.` };
  }
  // HIGH
  if (totalHours <= 11) {
    return { ...base, status: 'warning', color: 'amber', percentage: pct, message: "Sleep duration was on the higher side, which may leave you feeling groggy." };
  }
  // EXCESSIVE
  return { ...base, status: 'warning', color: 'amber', percentage: pct, message: "Sleep duration was unusually long, possibly reflecting a recovery day." };
};


/**
 * Generates the text summary and suggestions based on user stats using local logic.
 * Replaces previous AI implementation with offline-capable logic.
 */
export const generateDailySummary = async (stats: DailyStats): Promise<DailySummaryData> => {
  // 1. Generate structured metrics
  const mWater = evaluateWater(stats.waterL, stats.waterTargetL);
  const mSteps = evaluateSteps(stats.steps, stats.stepsTarget, stats.isRestDay);
  const mActive = evaluateActiveCalories(stats.activeCalories, stats.activeCaloriesTarget, stats.isRestDay);
  const mFood = evaluateCalorieIntake(stats.caloriesIn, stats.caloriesInTarget, stats.isFasting);
  const mSleep = evaluateSleep(stats.sleepHours, stats.sleepMinutes, stats.sleepTargetHours);

  const metrics = [mWater, mSteps, mActive, mFood, mSleep];

  // 2. Generate Local Insight
  let insight = "Consistency is the key to progress.";
  
  // Logic: Prioritize Danger > Warning > Success for the insight message
  const dangerMetric = metrics.find(m => m.status === 'danger');
  const warningMetric = metrics.find(m => m.status === 'warning');
  const successMetric = metrics.find(m => m.status === 'success');

  if (dangerMetric) {
    insight = `Focus on improving your ${dangerMetric.label} to get back on track tomorrow.`;
  } else if (warningMetric) {
    insight = `You're close on ${warningMetric.label}, a little push will get you there!`;
  } else if (successMetric) {
    insight = `Great job hitting your ${successMetric.label} goal today!`;
  } else {
    // Fallback if mostly neutral or no data
    const hasData = metrics.some(m => m.status !== 'neutral');
    if (hasData) {
       insight = "You've logged some good data today, keep it up!";
    } else {
       insight = "Log your activities to see how you're doing today.";
    }
  }

  // Simulate async delay slightly if needed, or return immediately
  return Promise.resolve({
    metrics,
    insight,
    suggestions: []
  });
};
