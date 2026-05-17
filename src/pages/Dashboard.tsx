import { useState } from 'react';
import { Link } from 'react-router-dom';
import Card, { CardHeader, CardTitle } from '@/components/ui/Card';
import Skeleton from '@/components/ui/Skeleton';
import { useDashboard } from '@/hooks/use-dashboard';
import { filterBirthdayStudents } from '@/domain/students/filters';
import { cn, formatCurrency, getInitials } from '@/lib/utils';
import { formatRelative, formatDayMonth } from '@/lib/date';
import NewStudentModal from '@/components/students/NewStudentModal';
import NewPaymentModal from '@/components/payments/NewPaymentModal';
import {
  Users, DollarSign,
  CreditCard, UserPlus, Dumbbell, ClipboardCheck, AlertTriangle as AlertIcon,
  Cake, ChevronRight, ArrowUpRight, ArrowDownRight,
} from 'lucide-react';

export default function Dashboard() {
  const { data, isLoading } = useDashboard();
  const [showNewStudent, setShowNewStudent] = useState(false);
  const [showNewPayment, setShowNewPayment] = useState(false);

  if (isLoading || !data) {
    return (
      <div className="space-y-8">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Card key={i} padding="sm">
              <Skeleton className="h-10 w-10 rounded-xl mb-3" />
              <Skeleton className="h-7 w-20 mb-1" />
              <Skeleton className="h-3 w-28" />
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const { stats, activities, students } = data;
  const birthdayStudents = filterBirthdayStudents(students);

  const statCards = [
    { label: 'Alunos Ativos', value: stats.active_students, sub: `de ${stats.total_students} total`, icon: Users, color: 'bg-indigo-50 text-indigo-600', trend: 'up' as const, trendValue: `${stats.new_this_month} novos` },
    { label: 'Receita do Mês', value: formatCurrency(stats.monthly_revenue), sub: 'mensalidades', icon: DollarSign, color: 'bg-emerald-50 text-emerald-600', trend: 'up' as const, trendValue: '+8%' },
    { label: 'Pendentes', value: stats.pending_payments, sub: `${stats.overdue_count} atrasados`, icon: CreditCard, color: 'bg-amber-50 text-amber-600', trend: 'down' as const, trendValue: 'atenção' },
    { label: 'Aniversariantes', value: stats.birthdays_this_month, sub: 'este mês', icon: Cake, color: 'bg-violet-50 text-violet-600', trend: null, trendValue: '' },
  ];

  const iconMap: Record<string, React.ElementType> = {
    'credit-card': CreditCard,
    'user-plus': UserPlus,
    'dumbbell': Dumbbell,
    'clipboard': ClipboardCheck,
    'alert-triangle': AlertIcon,
    'cake': Cake,
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">Visão geral da sua academia</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, sub, icon: Icon, color, trend, trendValue }) => (
          <Card key={label} padding="sm" className="relative overflow-hidden">
            <div className="flex items-start justify-between mb-3">
              <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center', color)}>
                <Icon className="h-5 w-5" />
              </div>
              {trend && (
                <span className={cn(
                  'inline-flex items-center gap-0.5 text-[11px] font-medium',
                  trend === 'up' ? 'text-emerald-600' : 'text-amber-600'
                )}>
                  {trend === 'up' ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                  {trendValue}
                </span>
              )}
            </div>
            <p className="text-2xl font-bold text-slate-900 tracking-tight">{value}</p>
            <p className="text-xs text-slate-400 mt-1">{sub}</p>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Atividades Recentes</CardTitle>
            </CardHeader>
            <div className="space-y-1">
              {activities.map((activity) => {
                const Icon = iconMap[activity.icon] || Users;
                return (
                  <div key={activity.id} className="flex items-start gap-4 p-3 rounded-xl hover:bg-slate-50 transition-colors group">
                    <div className={cn(
                      'h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5',
                      activity.type === 'payment_received' && 'bg-emerald-50 text-emerald-600',
                      activity.type === 'new_student' && 'bg-blue-50 text-blue-600',
                      activity.type === 'workout_updated' && 'bg-indigo-50 text-indigo-600',
                      activity.type === 'assessment_done' && 'bg-violet-50 text-violet-600',
                      activity.type === 'payment_overdue' && 'bg-red-50 text-red-600',
                      activity.type === 'birthday' && 'bg-amber-50 text-amber-600',
                    )}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800">{activity.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{activity.description}</p>
                    </div>
                    <span className="text-[11px] text-slate-400 whitespace-nowrap mt-1">
                      {formatRelative(activity.date)}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Ações Rápidas</CardTitle>
            </CardHeader>
            <div className="space-y-2">
              <button
                onClick={() => setShowNewStudent(true)}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors group cursor-pointer text-left"
              >
                <div className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <UserPlus className="h-4 w-4" />
                </div>
                <span className="text-sm font-medium text-slate-700 flex-1">Novo Aluno</span>
                <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-slate-500 transition-colors" />
              </button>
              <button
                onClick={() => setShowNewPayment(true)}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors group cursor-pointer text-left"
              >
                <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CreditCard className="h-4 w-4" />
                </div>
                <span className="text-sm font-medium text-slate-700 flex-1">Registrar Pagamento</span>
                <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-slate-500 transition-colors" />
              </button>
              <Link to="/assessments" className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors group cursor-pointer">
                <div className="h-8 w-8 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center">
                  <ClipboardCheck className="h-4 w-4" />
                </div>
                <span className="text-sm font-medium text-slate-700 flex-1">Nova Avaliação</span>
                <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-slate-500 transition-colors" />
              </Link>
            </div>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Aniversariantes do Mês</CardTitle>
            </CardHeader>
            <div className="space-y-3">
              {birthdayStudents.length > 0 ? (
                birthdayStudents.map((student) => (
                  <Link
                    key={student.id}
                    to={`/students/${student.id}`}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-amber-100 to-amber-200 flex items-center justify-center text-amber-700 text-xs font-bold flex-shrink-0">
                      {getInitials(student.name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{student.name}</p>
                      <p className="text-xs text-slate-400">{formatDayMonth(student.birth_date)}</p>
                    </div>
                    <Cake className="h-4 w-4 text-amber-400" />
                  </Link>
                ))
              ) : (
                <p className="text-sm text-slate-400 text-center py-3">Nenhum aniversariante este mês</p>
              )}
            </div>
          </Card>
        </div>
      </div>

      <NewStudentModal
        open={showNewStudent}
        onClose={() => setShowNewStudent(false)}
      />
      <NewPaymentModal
        open={showNewPayment}
        onClose={() => setShowNewPayment(false)}
      />
    </div>
  );
}
