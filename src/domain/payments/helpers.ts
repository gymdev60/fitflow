import type { Payment } from '@/types';
import { isThisMonthDate, parseDate } from '@/lib/date';

export function sumPaymentsThisMonth(payments: Payment[]): number {
  return payments
    .filter(p => p.status === 'paid' && isThisMonthDate(p.date))
    .reduce((sum, p) => sum + p.amount, 0);
}

export function sumPending(payments: Payment[]): number {
  return payments
    .filter(p => p.status === 'pending')
    .reduce((sum, p) => sum + p.amount, 0);
}

export function sumOverdue(payments: Payment[]): number {
  return payments
    .filter(p => p.status === 'overdue')
    .reduce((sum, p) => sum + p.amount, 0);
}

export function getNextPaymentDue(payments: Payment[]): Payment | undefined {
  return payments
    .filter(p => p.status === 'pending')
    .sort((a, b) => parseDate(a.due_date).getTime() - parseDate(b.due_date).getTime())[0];
}
