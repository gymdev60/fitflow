import type { Student } from '@/types';
import { getFirstName } from '@/lib/utils';
import { formatDayMonth, daysSince } from '@/lib/date';

export interface StudentSummary {
  /** Nome completo */
  fullName: string;
  /** Primeiro nome (para uso coloquial) */
  firstName: string;
  /** Status formatado */
  statusLabel: string;
  /** Plano atual */
  planName: string;
  /** Dias desde a última visita */
  daysSinceLastVisit: number | null;
  /** Se está com frequência em dia (últimos 7 dias) */
  isAttendingRegularly: boolean;
  /** Data de nascimento formatada */
  birthDateFormatted: string;
  /** Se faz aniversário este mês */
  birthdayThisMonth: boolean;
}

export function toStudentSummary(student: Student): StudentSummary {
  return {
    fullName: student.name,
    firstName: getFirstName(student.name),
    statusLabel: student.status === 'active' ? 'Ativo' : student.status === 'trial' ? 'Experimental' : 'Inativo',
    planName: student.plan,
    daysSinceLastVisit: student.last_visit ? daysSince(student.last_visit) : null,
    isAttendingRegularly: student.last_visit ? daysSince(student.last_visit) <= 7 : false,
    birthDateFormatted: formatDayMonth(student.birth_date),
    birthdayThisMonth: new Date().getMonth() === new Date(student.birth_date + 'T12:00:00').getMonth(),
  };
}
