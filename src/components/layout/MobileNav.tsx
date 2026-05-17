import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { LayoutDashboard, Users, CreditCard, Dumbbell, Activity } from 'lucide-react';

const links = [
  { to: '/', icon: LayoutDashboard, label: 'Início' },
  { to: '/students', icon: Users, label: 'Alunos' },
  { to: '/workouts', icon: Dumbbell, label: 'Treinos' },
  { to: '/payments', icon: CreditCard, label: 'Financeiro' },
  { to: '/history', icon: Activity, label: 'Atividades' },
];

export default function MobileNav() {
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/90 backdrop-blur-lg border-t border-slate-200/60 safe-area-bottom">
      <div className="flex items-center justify-around h-16 px-1">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center justify-center gap-0.5 min-w-0 flex-1 py-1 rounded-xl transition-colors',
                isActive ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'
              )
            }
          >
            <Icon className="h-5 w-5" strokeWidth={1.8} />
            <span className="text-[10px] font-medium whitespace-nowrap">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
