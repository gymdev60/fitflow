import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Tailwind merge com clsx — usar em TODOS os componentes */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Moeda brasileira */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

/** Iniciais de um nome (máx. 2 caracteres) */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

/** Primeiro nome */
export function getFirstName(name: string): string {
  return name.split(' ')[0];
}

/** Label humano para status */
export function getStatusLabel(status: string): string {
  const map: Record<string, string> = {
    active: 'Ativo',
    inactive: 'Inativo',
    trial: 'Experimental',
    paid: 'Pago',
    pending: 'Pendente',
    overdue: 'Atrasado',
  };
  return map[status] || status;
}

/** IMC */
export function calculateBMI(weight: number, height: number): number {
  const h = height / 100;
  return Math.round((weight / (h * h)) * 10) / 10;
}

/** Categoria do IMC */
export function getBMICategory(bmi: number): { label: string; color: string } {
  if (bmi < 18.5) return { label: 'Abaixo do peso', color: 'text-amber-500' };
  if (bmi < 25) return { label: 'Normal', color: 'text-emerald-500' };
  if (bmi < 30) return { label: 'Sobrepeso', color: 'text-orange-500' };
  return { label: 'Obesidade', color: 'text-red-500' };
}

/** Máscara de telefone simples */
export function maskPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

// ── Re-export do módulo canônico de datas ──
export {
  parseDate,
  formatFull,
  formatShort,
  formatNumeric,
  formatMonthYear,
  formatDayMonth,
  formatRelative,
  isTodayDate,
  isThisMonthDate,
  daysSince,
  isOverdue,
  startOfCurrentMonth,
  endOfCurrentMonth,
} from '@/lib/date';

// Aliases para compatibilidade com código existente
export { formatFull as formatDate, formatRelative as formatRelativeDate, parseDate as parseSafeDate, isThisMonthDate as isBirthdayThisMonth, formatDayMonth as getBirthdayDisplay } from '@/lib/date';

