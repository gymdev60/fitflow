import type { PhysicalAssessment } from '@/types';
import { parseDate } from '@/lib/date';

/** Ordena avaliações: mais recente primeiro */
export function sortByNewest(assessments: PhysicalAssessment[]): PhysicalAssessment[] {
  return [...assessments].sort(
    (a, b) => parseDate(b.date).getTime() - parseDate(a.date).getTime()
  );
}

/** Ordena avaliações: mais antiga primeiro (para gráficos) */
export function sortByOldest(assessments: PhysicalAssessment[]): PhysicalAssessment[] {
  return [...assessments].sort(
    (a, b) => parseDate(a.date).getTime() - parseDate(b.date).getTime()
  );
}

/** Dados para gráfico de evolução */
export interface ChartPoint {
  date: string;
  peso: number;
  gordura: number | null;
  musculo: number | null;
}

export function toChartData(assessments: PhysicalAssessment[]): ChartPoint[] {
  return sortByOldest(assessments).map(a => ({
    date: new Date(a.date + 'T12:00:00').toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }),
    peso: a.weight,
    gordura: a.body_fat,
    musculo: a.muscle_mass,
  }));
}

/** Compara duas avaliações consecutivas */
export function compareWithPrevious(
  current: PhysicalAssessment,
  previous: PhysicalAssessment | null
): { weightDiff: number; bfDiff: number | null } {
  if (!previous) return { weightDiff: 0, bfDiff: null };
  return {
    weightDiff: current.weight - previous.weight,
    bfDiff: (current.body_fat !== null && previous.body_fat !== null)
      ? current.body_fat - previous.body_fat
      : null,
  };
}
