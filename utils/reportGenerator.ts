
import { Pet, HealthRecord, NutritionLogEntry, WalkEntry } from '../types';

export interface ReportSummary {
  weightTrend: {
    change: number;
    status: 'Estable' | 'Aumento' | 'Descenso';
    percentage: string;
  };
  healthSummary: {
    pendingVaccines: number;
    lastVisit: string;
    criticalPathologies: string[];
  };
  activitySummary: {
    totalKmLastWeek: number;
    avgMinutesPerWalk: number;
  };
  nutritionSummary: {
    avgDailyCalories: number;
  };
}

export const generateReportData = (
  pet: Pet,
  health: HealthRecord[],
  nutrition: NutritionLogEntry[],
  walks: WalkEntry[]
): ReportSummary => {
  // 1. Análisis de Peso (Usando registros de citas + peso actual)
  const weights = health
    .filter(r => r.type === 'Appointment' && (r.details as any)?.weightAtVisit)
    .map(r => ({ date: r.date, weight: (r.details as any).weightAtVisit }));
  
  weights.push({ date: new Date().toISOString().split('T')[0], weight: pet.weight });
  
  const firstWeight = weights[0]?.weight || pet.weight;
  const lastWeight = pet.weight;
  const diff = lastWeight - firstWeight;
  
  // 2. Resumen Salud
  const today = new Date();
  const pendingVaccines = health.filter(r => 
    r.type === 'Vaccine' && 
    (r.details as any)?.nextDueDate && 
    new Date((r.details as any).nextDueDate) < today
  ).length;

  const lastVisit = health
    .filter(r => r.type === 'Appointment')
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]?.date || 'Sin registros';

  // 3. Actividad (Últimos 7 días)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(today.getDate() - 7);
  
  const recentWalks = walks.filter(w => new Date(w.date) >= sevenDaysAgo);
  const totalKm = recentWalks.reduce((sum, w) => sum + w.distanceKm, 0);
  const avgMin = recentWalks.length > 0 
    ? recentWalks.reduce((sum, w) => sum + w.durationMinutes, 0) / recentWalks.length 
    : 0;

  // 4. Nutrición
  const recentNutrition = nutrition.slice(-10);
  const avgCal = recentNutrition.length > 0
    ? recentNutrition.reduce((sum, n) => sum + (n.totalCalories || 0), 0) / recentNutrition.length
    : 0;

  return {
    weightTrend: {
      change: diff,
      status: diff > 0.5 ? 'Aumento' : diff < -0.5 ? 'Descenso' : 'Estable',
      percentage: (((lastWeight - firstWeight) / firstWeight) * 100).toFixed(1) + '%'
    },
    healthSummary: {
      pendingVaccines,
      lastVisit,
      criticalPathologies: health.filter(r => r.type === 'Pathology').map(r => r.description)
    },
    activitySummary: {
      totalKmLastWeek: parseFloat(totalKm.toFixed(2)),
      avgMinutesPerWalk: Math.round(avgMin)
    },
    nutritionSummary: {
      avgDailyCalories: Math.round(avgCal)
    }
  };
};
