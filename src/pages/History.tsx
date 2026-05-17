import Card from '@/components/ui/Card';
import { activities } from '@/lib/mock-data';
import { formatRelative } from '@/lib/date';
import { cn } from '@/lib/utils';
import {
  CreditCard, UserPlus, Dumbbell, ClipboardCheck, AlertTriangle, Cake, Users,
} from 'lucide-react';

const iconMap: Record<string, React.ElementType> = {
  'credit-card': CreditCard,
  'user-plus': UserPlus,
  'dumbbell': Dumbbell,
  'clipboard': ClipboardCheck,
  'alert-triangle': AlertTriangle,
  'cake': Cake,
};

const iconColors: Record<string, string> = {
  'payment_received': 'bg-emerald-50 text-emerald-600',
  'new_student': 'bg-blue-50 text-blue-600',
  'workout_updated': 'bg-indigo-50 text-indigo-600',
  'assessment_done': 'bg-violet-50 text-violet-600',
  'payment_overdue': 'bg-red-50 text-red-600',
  'birthday': 'bg-amber-50 text-amber-600',
};

export default function History() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Atividades</h1>
        <p className="text-sm text-slate-500 mt-1">Tudo que acontece na sua academia</p>
      </div>

      <Card>
        <div className="relative">
          <div className="absolute left-[23px] top-0 bottom-0 w-px bg-slate-100" />
          <div className="space-y-1">
            {activities.map((activity) => {
              const Icon = iconMap[activity.icon] || Users;
              const iconColor = iconColors[activity.type] || 'bg-slate-50 text-slate-500';
              return (
                <div key={activity.id} className="flex gap-4 pl-1 group">
                  <div className={cn(
                    'relative z-10 flex-shrink-0 h-12 w-12 rounded-xl flex items-center justify-center mt-1 ring-4 ring-white transition-all duration-200 group-hover:scale-105',
                    iconColor
                  )}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 pb-5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-slate-800">{activity.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                          <span className="font-medium text-slate-700">{activity.student_name}</span>
                          {' — '}{activity.description}
                        </p>
                      </div>
                      <span className="text-[11px] text-slate-400 whitespace-nowrap mt-0.5 font-medium tabular-nums">
                        {formatRelative(activity.date)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Card>
    </div>
  );
}
