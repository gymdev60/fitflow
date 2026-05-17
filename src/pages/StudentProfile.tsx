import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { useStudentProfile } from '@/hooks/use-student-profile';
import type { StudentInsight } from '@/domain/students/insights';
import type { HistoryEntry } from '@/types';
import Card, { CardHeader, CardTitle } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Skeleton from '@/components/ui/Skeleton';
import EmptyState from '@/components/ui/EmptyState';
import WhatsAppModal from '@/components/students/WhatsAppModal';
import { cn, formatCurrency, getInitials, getFirstName, getStatusLabel, calculateBMI, getBMICategory } from '@/lib/utils';
import { formatFull, formatRelative, formatDayMonth, daysSince } from '@/lib/date';
import {
  ArrowLeft, Phone, Calendar, Edit3, Dumbbell,
  ClipboardCheck, FileText, DollarSign, ChevronRight,
  Activity, Lightbulb, AlertTriangle, Sparkles,
  Zap, MessageCircle, ShieldCheck, Mail,
} from 'lucide-react';

// ── Schema & Form ────────────────────────────────────────────

const noteSchema = z.object({
  note: z.string().min(3, 'Mínimo de 3 caracteres').max(500, 'Máximo de 500 caracteres'),
});
type NoteFormData = z.infer<typeof noteSchema>;

function NoteForm({ firstName }: { firstName: string }) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<NoteFormData>({
    resolver: zodResolver(noteSchema),
    defaultValues: { note: '' },
  });

  const onSubmit = async () => {
    await new Promise(r => setTimeout(r, 400));
    toast.success('Observação salva com sucesso');
    reset();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex gap-2 items-start">
      <div className="flex-1">
        <input
          {...register('note')}
          placeholder={`Nova observação sobre ${firstName}...`}
          className="w-full h-10 px-4 text-sm rounded-xl border border-slate-200 bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
        />
        {errors.note && <p className="text-xs text-red-500 mt-1">{errors.note.message}</p>}
      </div>
      <Button type="submit" size="md" loading={isSubmitting}>Salvar</Button>
    </form>
  );
}

// ── Timeline Event ────────────────────────────────────────────

const timelineIcons: Record<string, React.ElementType> = {
  assessment: ClipboardCheck,
  workout_change: Dumbbell,
  payment: DollarSign,
  observation: FileText,
  visit: Activity,
  plan_change: ShieldCheck,
};

const timelineColors: Record<string, string> = {
  assessment: 'bg-violet-50 text-violet-600 border-violet-100',
  workout_change: 'bg-indigo-50 text-indigo-600 border-indigo-100',
  payment: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  observation: 'bg-amber-50 text-amber-600 border-amber-100',
  visit: 'bg-sky-50 text-sky-600 border-sky-100',
  plan_change: 'bg-rose-50 text-rose-600 border-rose-100',
};

function TimelineEvent({ entry, isLast }: { entry: HistoryEntry; isLast: boolean }) {
  const Icon = timelineIcons[entry.type] || FileText;
  const color = timelineColors[entry.type] || 'bg-slate-50 text-slate-500 border-slate-100';

  return (
    <div className="flex gap-4 group">
      <div className="flex flex-col items-center">
        <div className={cn(
          'relative z-10 flex-shrink-0 h-11 w-11 rounded-2xl border-2 flex items-center justify-center transition-all duration-200 group-hover:scale-105 group-hover:shadow-sm',
          color
        )}>
          <Icon className="h-4.5 w-4.5" strokeWidth={1.8} />
        </div>
        {!isLast && <div className="w-0.5 flex-1 bg-slate-100 group-last:hidden mt-1.5 mb-1.5" />}
      </div>
      <div className={cn('flex-1 pb-6', isLast && 'pb-0')}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-800 leading-snug">{entry.title}</p>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">{entry.description}</p>
          </div>
          <span className="text-[11px] text-slate-400 whitespace-nowrap mt-0.5 font-medium tabular-nums">
            {formatRelative(entry.date)}
          </span>
        </div>
      </div>
    </div>
  );
}

// ── Insight Card ──────────────────────────────────────────────

const insightStyles = {
  warning: 'bg-amber-50 border-amber-100 text-amber-800',
  info: 'bg-blue-50 border-blue-100 text-blue-800',
  success: 'bg-emerald-50 border-emerald-100 text-emerald-800',
  danger: 'bg-red-50 border-red-100 text-red-800',
};

const insightIcons = {
  warning: AlertTriangle,
  info: Lightbulb,
  success: Sparkles,
  danger: AlertTriangle,
};

function InsightCard({ insight }: { insight: StudentInsight }) {
  const Icon = insightIcons[insight.type] || Lightbulb;

  return (
    <div className={cn(
      'flex items-start gap-3 p-3 rounded-xl border transition-all duration-200 hover:shadow-sm',
      insightStyles[insight.type]
    )}>
      <Icon className="h-4 w-4 flex-shrink-0 mt-0.5" strokeWidth={1.8} />
      <div className="min-w-0">
        <p className="text-sm font-medium">{insight.message}</p>
        {insight.detail && (
          <p className="text-xs opacity-70 mt-0.5">{insight.detail}</p>
        )}
      </div>
    </div>
  );
}

// ── MAIN COMPONENT ────────────────────────────────────────────

export default function StudentProfile() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = useStudentProfile(id!);
  const [showWhatsApp, setShowWhatsApp] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10 rounded-xl" />
          <div>
            <Skeleton className="h-7 w-48 mb-1" />
            <Skeleton className="h-4 w-24" />
          </div>
        </div>
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-96 w-full rounded-2xl" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-48 w-full rounded-2xl" />
            <Skeleton className="h-40 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-500">Aluno não encontrado</p>
        <Link to="/students" className="text-indigo-600 text-sm mt-2 inline-block font-medium">Voltar para alunos</Link>
      </div>
    );
  }

  const { student, timeline, studentPayments, studentAssessments, studentWorkouts, insights } = data;
  const firstName = getFirstName(student.name);
  const latestAssessment = studentAssessments[0] || null;
  const bmi = latestAssessment ? calculateBMI(latestAssessment.weight, latestAssessment.height) : null;
  const bmiCategory = bmi ? getBMICategory(bmi) : null;
  const daysSinceVisit = student.last_visit ? daysSince(student.last_visit) : null;
  const isRegular = daysSinceVisit !== null && daysSinceVisit <= 7;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* ═══ HEADER ═══ */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <Link
          to="/students"
          className="p-2.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors self-start"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>

        <div className="flex-1 flex items-center gap-4">
          {/* Avatar */}
          <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl bg-gradient-to-br from-indigo-400 via-indigo-500 to-violet-500 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-200 flex-shrink-0 ring-4 ring-white">
            {getInitials(student.name)}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight truncate">
                {student.name}
              </h1>
              <Badge
                variant={student.status === 'active' ? 'success' : student.status === 'trial' ? 'info' : 'default'}
                size="md"
              >
                {getStatusLabel(student.status)}
              </Badge>
            </div>

            <div className="flex items-center gap-3 mt-1.5 flex-wrap text-xs sm:text-sm">
              <span className="inline-flex items-center gap-1 text-slate-500">
                <div className={cn('h-1.5 w-1.5 rounded-full', isRegular ? 'bg-emerald-400' : 'bg-amber-400')} />
                {daysSinceVisit === null
                  ? 'Nunca frequentou'
                  : daysSinceVisit === 0
                    ? 'Treinou hoje'
                    : `Último treino: ${daysSinceVisit === 1 ? 'ontem' : `há ${daysSinceVisit} dias`}`
                }
              </span>
              <span className="text-slate-300 hidden sm:inline">•</span>
              <span className="text-slate-500 flex items-center gap-1">
                <Zap className="h-3 w-3" />
                {student.plan}
              </span>
              <span className="text-slate-300 hidden sm:inline">•</span>
              <span className="text-slate-500 flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                Aluno desde {formatFull(student.start_date)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-2 self-start sm:self-center">
          <Button variant="secondary" size="sm">
            <Edit3 className="h-3.5 w-3.5" />
            Editar
          </Button>
          <Button
            variant="primary"
            size="sm"
            className="bg-emerald-600 hover:bg-emerald-500 shadow-emerald-200"
            onClick={() => setShowWhatsApp(true)}
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp
          </Button>
        </div>
      </div>

      {/* ═══ BODY ═══ */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* ── COLUNA PRINCIPAL ── */}
        <div className="lg:col-span-2 space-y-5">
          {/* Insights */}
          {insights.length > 0 && (
            <div className="space-y-2">
              {insights.map(insight => (
                <InsightCard key={insight.id} insight={insight} />
              ))}
            </div>
          )}

          {/* Snapshot Rápido */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Link to={`/students/${id}/workouts`} className="group">
              <Card padding="sm" hover className="text-center h-full">
                <div className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-2 group-hover:scale-105 transition-transform">
                  <Dumbbell className="h-4.5 w-4.5" />
                </div>
                <p className="text-xs text-slate-400">Treinos</p>
                <p className="text-lg font-bold text-slate-800">{studentWorkouts.length}</p>
              </Card>
            </Link>

            <Link to={`/students/${id}/assessments`} className="group">
              <Card padding="sm" hover className="text-center h-full">
                <div className="h-9 w-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center mx-auto mb-2 group-hover:scale-105 transition-transform">
                  <ClipboardCheck className="h-4.5 w-4.5" />
                </div>
                <p className="text-xs text-slate-400">Avaliações</p>
                <p className="text-lg font-bold text-slate-800">{studentAssessments.length}</p>
              </Card>
            </Link>

            <Card padding="sm" className="text-center">
              <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-2">
                <Activity className="h-4.5 w-4.5" />
              </div>
              <p className="text-xs text-slate-400">IMC</p>
              <p className="text-lg font-bold text-slate-800">
                {bmi !== null ? bmi : '—'}
                {bmiCategory && (
                  <span className={`text-xs ml-1 font-medium ${bmiCategory.color}`}>{bmiCategory.label}</span>
                )}
              </p>
            </Card>

            <Card padding="sm" className="text-center">
              <div className="h-9 w-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-2">
                <Calendar className="h-4.5 w-4.5" />
              </div>
              <p className="text-xs text-slate-400">Está conosco</p>
              <p className="text-lg font-bold text-slate-800">
                {daysSince(student.start_date) > 365
                  ? `${Math.floor(daysSince(student.start_date) / 365)}a`
                  : `${daysSince(student.start_date)}d`
                }
              </p>
            </Card>
          </div>

          {/* Última Avaliação Resumida */}
          {latestAssessment && (
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Última avaliação física</CardTitle>
                  <p className="text-xs text-slate-400 mt-0.5">{formatFull(latestAssessment.date)}</p>
                </div>
              </CardHeader>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Peso', value: `${latestAssessment.weight} kg` },
                  { label: 'Altura', value: `${latestAssessment.height} cm` },
                  { label: 'Gordura corporal', value: `${latestAssessment.body_fat}%` },
                  { label: 'Massa muscular', value: `${latestAssessment.muscle_mass} kg` },
                ].map(({ label, value }) => (
                  <div key={label} className="space-y-0.5">
                    <p className="text-[11px] text-slate-400 uppercase tracking-wide">{label}</p>
                    <p className="text-base font-bold text-slate-900">{value}</p>
                  </div>
                ))}
              </div>
              {studentAssessments.length > 1 && (
                <Link
                  to={`/students/${id}/assessments`}
                  className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700 font-medium mt-4 transition-colors"
                >
                  Histórico completo
                  <ChevronRight className="h-3 w-3" />
                </Link>
              )}
            </Card>
          )}

          {/* ═══ TIMELINE ═══ */}
          <Card>
            <CardHeader>
              <CardTitle>Linha do tempo</CardTitle>
              <span className="text-xs text-slate-400">{timeline.length} eventos</span>
            </CardHeader>
            <div className="mt-2">
              {timeline.length > 0 ? (
                timeline.map((entry, i) => (
                  <TimelineEvent
                    key={entry.id}
                    entry={entry}
                    isLast={i === timeline.length - 1}
                  />
                ))
              ) : (
                <EmptyState
                  icon={Activity}
                  title="Nenhum evento registrado"
                  description="A linha do tempo será preenchida conforme o aluno interage com a academia"
                />
              )}
            </div>
          </Card>
        </div>

        {/* ── SIDEBAR ── */}
        <div className="space-y-4">
          {/* Info rápidas */}
          <Card>
            <CardHeader>
              <CardTitle>Informações</CardTitle>
            </CardHeader>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-2">
                <Phone className="h-4 w-4 text-slate-400 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-slate-400">Telefone</p>
                  <p className="text-sm font-medium text-slate-700 truncate">{student.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-2">
                <Mail className="h-4 w-4 text-slate-400 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-slate-400">Email</p>
                  <p className="text-sm font-medium text-slate-700 truncate">{student.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-2">
                <Calendar className="h-4 w-4 text-slate-400 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-slate-400">Nascimento</p>
                  <p className="text-sm font-medium text-slate-700">{formatDayMonth(student.birth_date)}</p>
                </div>
              </div>
            </div>
          </Card>

          {/* Treinos */}
          <Card>
            <CardHeader>
              <CardTitle>Treinos</CardTitle>
            </CardHeader>
            {studentWorkouts.length > 0 ? (
              <div className="space-y-1.5">
                {studentWorkouts.map(w => (
                  <Link
                    key={w.id}
                    to={`/students/${id}/workouts`}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors group"
                  >
                    <div className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
                      <Dumbbell className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{w.name}</p>
                      <p className="text-xs text-slate-400">{w.exercises.length} exercícios</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-slate-500 transition-colors flex-shrink-0" />
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState title="Nenhum treino" description="Cadastre o primeiro treino" />
            )}
          </Card>

          {/* Pagamentos */}
          <Card>
            <CardHeader>
              <CardTitle>Pagamentos recentes</CardTitle>
            </CardHeader>
            {studentPayments.length > 0 ? (
              <div className="space-y-1.5">
                {studentPayments.slice(0, 4).map(p => (
                  <div key={p.id} className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={cn(
                        'h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0',
                        p.status === 'paid' ? 'bg-emerald-50 text-emerald-600' :
                        p.status === 'pending' ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-600'
                      )}>
                        <DollarSign className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-800 truncate">{p.plan_month}</p>
                        <p className="text-xs text-slate-400">{formatFull(p.date)}</p>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0 ml-2">
                      <p className="text-sm font-semibold text-slate-800">{formatCurrency(p.amount)}</p>
                      <Badge variant={p.status === 'paid' ? 'success' : p.status === 'pending' ? 'warning' : 'danger'} size="sm">
                        {getStatusLabel(p.status)}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState title="Nenhum pagamento" description="Registre o primeiro pagamento" />
            )}
          </Card>

          {/* Observações */}
          <Card>
            <CardHeader>
              <CardTitle>Observações</CardTitle>
            </CardHeader>
            {student.notes && (
              <p className="text-sm text-slate-600 leading-relaxed mb-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                {student.notes}
              </p>
            )}
            <NoteForm firstName={firstName} />
          </Card>
        </div>
      </div>

      <WhatsAppModal
        open={showWhatsApp}
        onClose={() => setShowWhatsApp(false)}
        student={student}
        payments={studentPayments}
        assessments={studentAssessments}
        workouts={studentWorkouts}
      />
    </div>
  );
}
