import { useQuery } from '@tanstack/react-query';
import type { DashboardStats, ActivityEntry, Student } from '@/types';
import { dashboardStats, activities, students } from '@/lib/mock-data';

async function fetchDashboard(): Promise<{
  stats: DashboardStats;
  activities: ActivityEntry[];
  students: Student[];
}> {
  // Simula chamada de API — substituir por fetch real do Supabase
  await new Promise(r => setTimeout(r, 300));
  return { stats: dashboardStats, activities, students };
}

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: fetchDashboard,
    staleTime: 1000 * 60 * 2,
  });
}
