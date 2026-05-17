import type { Student } from '@/types';
import { isThisMonthDate } from '@/lib/date';

export type StudentFilter = 'all' | 'active' | 'inactive' | 'trial';

export function filterStudents(students: Student[], filter: StudentFilter, search: string): Student[] {
  return students.filter(s => {
    const matchesFilter = filter === 'all' || s.status === filter;
    const matchesSearch = search === '' ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });
}

export function filterBirthdayStudents(students: Student[]): Student[] {
  return students.filter(s => s.status === 'active' && isThisMonthDate(s.birth_date));
}

export function countByStatus(students: Student[], status: Student['status']): number {
  return students.filter(s => s.status === status).length;
}
