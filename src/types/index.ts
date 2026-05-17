export interface Student {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar_url: string | null;
  status: 'active' | 'inactive' | 'trial';
  plan: string;
  start_date: string;
  birth_date: string;
  notes: string;
  last_visit: string | null;
  created_at: string;
}

export interface Payment {
  id: string;
  student_id: string;
  student_name: string;
  amount: number;
  date: string;
  due_date: string;
  status: 'paid' | 'pending' | 'overdue';
  method: 'pix' | 'credit_card' | 'cash' | 'transfer';
  plan_month: string;
}

export interface Workout {
  id: string;
  student_id: string;
  name: string;
  type: 'A' | 'B' | 'C' | 'D' | 'E' | 'custom';
  created_at: string;
  updated_at: string;
  exercises: WorkoutExercise[];
}

export interface WorkoutExercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  load: string;
  rest: string;
  notes: string;
  order: number;
  category: string;
}

export interface PhysicalAssessment {
  id: string;
  student_id: string;
  date: string;
  weight: number;
  height: number;
  body_fat: number | null;
  muscle_mass: number | null;
  chest: number | null;
  waist: number | null;
  hip: number | null;
  left_arm: number | null;
  right_arm: number | null;
  left_thigh: number | null;
  right_thigh: number | null;
  notes: string;
  photos: string[];
}

export interface HistoryEntry {
  id: string;
  student_id: string;
  type: 'assessment' | 'workout_change' | 'payment' | 'observation' | 'visit' | 'plan_change';
  title: string;
  description: string;
  date: string;
  metadata: Record<string, string>;
}

export interface ActivityEntry {
  id: string;
  type: 'new_student' | 'payment_received' | 'payment_overdue' | 'workout_updated' | 'assessment_done' | 'birthday';
  title: string;
  description: string;
  student_name: string;
  date: string;
  icon: string;
}

export interface DashboardStats {
  total_students: number;
  active_students: number;
  monthly_revenue: number;
  pending_payments: number;
  overdue_count: number;
  new_this_month: number;
  birthdays_this_month: number;
}
