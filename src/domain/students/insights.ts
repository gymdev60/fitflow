import type { Student, Payment, PhysicalAssessment, HistoryEntry } from '@/types';
import { daysSince, isOverdue } from '@/lib/date';
import { formatCurrency } from '@/lib/utils';

export interface StudentInsight {
  id: string;
  type: 'warning' | 'info' | 'success' | 'danger';
  message: string;
  detail?: string;
}

export function generateInsights(
  student: Student,
  payments: Payment[],
  assessments: PhysicalAssessment[],
  _history: HistoryEntry[]
): StudentInsight[] {
  const insights: StudentInsight[] = [];

  // 1 — Sem avaliação recente (90+ dias)
  if (assessments.length === 0) {
    insights.push({
      id: 'no-assessment',
      type: 'warning',
      message: 'Nenhuma avaliação física registrada',
      detail: 'Faça a primeira avaliação para acompanhar a evolução',
    });
  } else {
    const lastAssessment = assessments[0]; // newest first
    const daysSinceAssessment = daysSince(lastAssessment.date);
    if (daysSinceAssessment > 90) {
      insights.push({
        id: 'stale-assessment',
        type: 'warning',
        message: `Sem avaliação há ${daysSinceAssessment} dias`,
        detail: 'Recomende uma nova avaliação para acompanhar o progresso',
      });
    }
  }

  // 2 — Sem frequência recente (15+ dias sem visita)
  if (student.last_visit) {
    const daysSinceVisit = daysSince(student.last_visit);
    if (daysSinceVisit > 15) {
      insights.push({
        id: 'absent',
        type: 'danger',
        message: `${daysSinceVisit} dias sem frequentar`,
        detail: 'Considere entrar em contato para reengajar o aluno',
      });
    }
  }

  // 3 — Pagamento vencendo ou vencido
  const pendingPayment = payments.find(p => p.status === 'pending');
  if (pendingPayment) {
    if (isOverdue(pendingPayment.due_date)) {
      insights.push({
        id: 'payment-overdue',
        type: 'danger',
        message: 'Pagamento em atraso',
        detail: `${formatCurrency(pendingPayment.amount)} — ${pendingPayment.plan_month}`,
      });
    } else {
      insights.push({
        id: 'payment-due-soon',
        type: 'warning',
        message: 'Pagamento próximo do vencimento',
        detail: `${formatCurrency(pendingPayment.amount)} vence em breve`,
      });
    }
  }

  // 4 — Evolução positiva (se houver 2+ avaliações)
  if (assessments.length >= 2) {
    const latest = assessments[0];
    const previous = assessments[1];
    const weightDiff = previous.weight - latest.weight;

    if (Math.abs(weightDiff) >= 1) {
      insights.push({
        id: 'weight-progress',
        type: weightDiff > 0 ? 'success' : 'info',
        message: weightDiff > 0
          ? `↓ ${weightDiff.toFixed(1)}kg desde a última avaliação`
          : `↑ ${Math.abs(weightDiff).toFixed(1)}kg desde a última avaliação`,
        detail: 'Continue acompanhando a evolução',
      });
    }

    if (latest.body_fat !== null && previous.body_fat !== null) {
      const bfDiff = previous.body_fat - latest.body_fat;
      if (Math.abs(bfDiff) >= 1) {
        insights.push({
          id: 'bf-progress',
          type: bfDiff > 0 ? 'success' : 'warning',
          message: bfDiff > 0
            ? `↓ ${bfDiff.toFixed(0)}% de gordura corporal`
            : `↑ ${Math.abs(bfDiff).toFixed(0)}% de gordura corporal`,
          detail: 'Acompanhe a composição corporal de perto',
        });
      }
    }
  }

  // 5 — Aluno novo (experimental)
  if (student.status === 'trial') {
    insights.push({
      id: 'trial-period',
      type: 'info',
      message: 'Período experimental ativo',
      detail: 'Aproveite para engajar o aluno e converter para o plano',
    });
  }

  // 6 — Aluno inativo
  if (student.status === 'inactive') {
    insights.push({
      id: 'inactive',
      type: 'warning',
      message: 'Aluno inativo',
      detail: 'Considere um plano de reativação',
    });
  }

  return insights;
}
