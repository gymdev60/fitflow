import { parseISO, format, isToday, isThisMonth, differenceInDays, isBefore, startOfMonth, endOfMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale';

/**
 * Parse seguro de data independente de timezone.
 * Strings sem horário ('2025-06-01') são ancoradas em T12:00:00
 * para evitar o deslocamento UTC→local (Brasil = UTC-3).
 */
export function parseDate(dateStr: string): Date {
  if (dateStr.includes('T')) {
    return parseISO(dateStr);
  }
  return parseISO(dateStr + 'T12:00:00');
}

/** Formato longo: "10 de jun de 2025" */
export function formatFull(dateStr: string): string {
  return format(parseDate(dateStr), "d 'de' MMM 'de' yyyy", { locale: ptBR });
}

/** Formato curto: "10 jun 2025" */
export function formatShort(dateStr: string): string {
  return format(parseDate(dateStr), "d MMM yyyy", { locale: ptBR });
}

/** Formato numérico: "10/06/2025" */
export function formatNumeric(dateStr: string): string {
  return format(parseDate(dateStr), 'dd/MM/yyyy', { locale: ptBR });
}

/** Mês e ano: "Junho 2025" */
export function formatMonthYear(dateStr: string): string {
  return format(parseDate(dateStr), "MMMM 'de' yyyy", { locale: ptBR });
}

/** Dia e mês: "10 de junho" */
export function formatDayMonth(dateStr: string): string {
  return format(parseDate(dateStr), "d 'de' MMMM", { locale: ptBR });
}

/**
 * Formato relativo: "Agora", "5min atrás", "2h atrás", "Ontem", "3d atrás",
 * "2sem atrás", ou formato curto para datas mais antigas.
 */
export function formatRelative(dateStr: string): string {
  const d = parseDate(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours === 0) {
      const diffMinutes = Math.floor(diffMs / (1000 * 60));
      return diffMinutes <= 1 ? 'Agora' : `${diffMinutes}min atrás`;
    }
    return `${diffHours}h atrás`;
  }
  if (diffDays === 1) return 'Ontem';
  if (diffDays < 7) return `${diffDays}d atrás`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}sem atrás`;
  return formatShort(dateStr);
}

/** Re-export date-fns helpers com parseDate embutido */
export function isTodayDate(dateStr: string): boolean {
  return isToday(parseDate(dateStr));
}

export function isThisMonthDate(dateStr: string): boolean {
  return isThisMonth(parseDate(dateStr));
}

export function daysSince(dateStr: string): number {
  return differenceInDays(new Date(), parseDate(dateStr));
}

export function isOverdue(dueDate: string): boolean {
  return isBefore(parseDate(dueDate), new Date());
}

export function startOfCurrentMonth(): Date {
  return startOfMonth(new Date());
}

export function endOfCurrentMonth(): Date {
  return endOfMonth(new Date());
}
