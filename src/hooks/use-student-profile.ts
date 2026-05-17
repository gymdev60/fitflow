import { useQuery } from '@tanstack/react-query';
import type { Student, HistoryEntry, Payment, PhysicalAssessment, Workout } from '@/types';
import { students, history, payments, assessments, workouts } from '@/lib/mock-data';
import { sortByNewest } from '@/domain/assessments/helpers';
import { generateInsights, type StudentInsight } from '@/domain/students/insights';
import { parseDate } from '@/lib/date';

interface StudentProfileData {
  student: Student;
  timeline: HistoryEntry[];
  studentPayments: Payment[];
  studentAssessments: PhysicalAssessment[];
  studentWorkouts: Workout[];
  insights: StudentInsight[];
}

/** Sort payments newest-first by date */
function sortPaymentsByNewest(paymentList: Payment[]): Payment[] {
  return [...paymentList].sort(
    (a, b) => parseDate(b.date).getTime() - parseDate(a.date).getTime()
  );
}

async function fetchStudentProfile(id: string): Promise<StudentProfileData | null> {
  await new Promise(r => setTimeout(r, 200));

  const student = students.find(s => s.id === id);
  if (!student) return null;

  const studentHistory = history[id] || [];
  const rawPayments = payments.filter(p => p.student_id === id);
  const studentAssessments = sortByNewest(assessments[id] || []);
  const studentWorkouts = workouts[id] || [];

  return {
    student,
    timeline: [...studentHistory].sort(
      (a, b) => parseDate(b.date).getTime() - parseDate(a.date).getTime()
    ),
    studentPayments: sortPaymentsByNewest(rawPayments),
    studentAssessments,
    studentWorkouts,
    insights: generateInsights(student, sortPaymentsByNewest(rawPayments), studentAssessments, studentHistory),
  };
}

export function useStudentProfile(id: string) {
  return useQuery({
    queryKey: ['student', id],
    queryFn: () => fetchStudentProfile(id),
    enabled: !!id,
    staleTime: 1000 * 60,
  });
}
