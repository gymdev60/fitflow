import { useState, useCallback, useMemo } from 'react';
import toast from 'react-hot-toast';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import { cn, formatCurrency, getFirstName, getInitials, calculateBMI, getBMICategory } from '@/lib/utils';
import { formatFull, daysSince } from '@/lib/date';
import type { Student, Payment, PhysicalAssessment, Workout } from '@/types';
import {
  MessageCircle, Copy, CreditCard,
  TrendingUp, Sparkles, Calendar, Heart,
} from 'lucide-react';

// ═══════════════════════════════════════════════════════════════
// Message templates
// ═══════════════════════════════════════════════════════════════

interface Template {
  id: string;
  icon: React.ElementType;
  label: string;
  description: string;
  color: string;
  enabled: (ctx: BuildContext) => boolean;
  buildMessage: (ctx: BuildContext) => string;
}

interface BuildContext {
  student: Student;
  firstName: string;
  payment: Payment | undefined;
  assessment: PhysicalAssessment | null;
  workouts: Workout[];
  daysSinceVisit: number | null;
  bmi: number | null;
  bmiLabel: string;
}

function paymentSummary(p: Payment | undefined): string {
  if (!p) return 'Sem pagamentos registrados';
  if (p.status === 'paid') return `✅ Pago: ${formatCurrency(p.amount)} — ${p.plan_month}`;
  if (p.status === 'pending') return `⚠️ Pendente: ${formatCurrency(p.amount)} — ${p.plan_month}`;
  return `🔴 Atrasado: ${formatCurrency(p.amount)} — ${p.plan_month}`;
}

function assessmentSummary(a: PhysicalAssessment | null, bmi: number | null, bmiLabel: string): string {
  if (!a) return '';
  const bmiLine = bmi !== null ? ` • IMC ${bmi} (${bmiLabel})` : '';
  return [
    `📊 Última avaliação: ${formatFull(a.date)}`,
    `   Peso: ${a.weight}kg • Altura: ${a.height}cm${bmiLine}`,
    a.body_fat !== null ? `   Gordura corporal: ${a.body_fat}%` : '',
    a.muscle_mass !== null ? `   Massa muscular: ${a.muscle_mass}kg` : '',
  ].filter(Boolean).join('\n');
}

const templates: Template[] = [
  {
    id: 'progress',
    icon: TrendingUp,
    label: 'Evolução',
    description: 'Compartilhar progresso do aluno',
    color: 'bg-emerald-50 text-emerald-600',
    enabled: () => true,
    buildMessage: (ctx) => {
      const assessPart = assessmentSummary(ctx.assessment, ctx.bmi, ctx.bmiLabel);
      return [
        `🏋️ *${ctx.student.name}* — Resumo FitFlow`,
        '',
        `📅 Plano: ${ctx.student.plan}`,
        ctx.daysSinceVisit !== null
          ? `⏱️ Último treino: ${ctx.daysSinceVisit === 0 ? 'Hoje' : ctx.daysSinceVisit === 1 ? 'Ontem' : `Há ${ctx.daysSinceVisit} dias`}`
          : '',
        assessPart,
        '',
        `💪 Continue com o ótimo trabalho, ${ctx.firstName}!`,
        '',
        `_Enviado via FitFlow_`,
      ].filter(Boolean).join('\n');
    },
  },
  {
    id: 'payment',
    icon: CreditCard,
    label: 'Financeiro',
    description: 'Aviso de pagamento ou cobrança',
    color: 'bg-amber-50 text-amber-600',
    enabled: () => true,
    buildMessage: (ctx) => {
      const p = ctx.payment;
      const isOverdue = p?.status === 'overdue';
      const isPending = p?.status === 'pending';
      const tone = isOverdue ? 'não identificamos' : isPending ? 'lembramos que' : 'confirmamos que';
      const action = isOverdue || isPending ? 'Regularize agora' : 'Obrigado por manter seu plano em dia';

      return [
        `💳 *${ctx.student.name}* — Financeiro FitFlow`,
        '',
        `Olá ${ctx.firstName}, ${tone} ${paymentSummary(p).replace(/^[✅⚠️🔴]\s/, '').toLowerCase()}`,
        '',
        `📌 ${action} e continue aproveitando:`,
        `   • ${ctx.workouts.length} treinos personalizados`,
        `   • Acompanhamento de evolução`,
        ctx.assessment ? '   • Avaliações físicas regulares' : '',
        '',
        `Qualquer dúvida, é só falar com a gente! 💪`,
        '',
        `_FitFlow — Gestão de Academia_`,
      ].filter(Boolean).join('\n');
    },
  },
  {
    id: 'absence',
    icon: Calendar,
    label: 'Faltas',
    description: 'Aluno ausente há vários dias',
    color: 'bg-rose-50 text-rose-600',
    enabled: (ctx) => ctx.daysSinceVisit !== null && ctx.daysSinceVisit >= 7,
    buildMessage: (ctx) => {
      const days = ctx.daysSinceVisit ?? 0;
      return [
        `👋 *${ctx.student.name}*, sentimos sua falta!`,
        '',
        `Faz ${days} dias que você não aparece na academia.`,
        '',
        `Sabemos que a rotina é corrida, mas cada treino conta! 🎯`,
        '',
        ctx.assessment
          ? `📊 Sua última avaliação (${formatFull(ctx.assessment.date)}) mostrou ótimos resultados. Vamos continuar?`
          : `💪 Seus treinos estão te esperando!`,
        '',
        `Vem treinar amanhã? Te esperamos!`,
        '',
        `_FitFlow — Gestão de Academia_`,
      ].filter(Boolean).join('\n');
    },
  },
  {
    id: 'welcome',
    icon: Heart,
    label: 'Boas-vindas',
    description: 'Mensagem para aluno novo',
    color: 'bg-violet-50 text-violet-600',
    enabled: () => true,
    buildMessage: (ctx) => {
      return [
        `🎉 *${ctx.student.name}*, seja bem-vindo(a)!`,
        '',
        `Sua matrícula no plano *${ctx.student.plan}* está confirmada.`,
        '',
        `O que temos pra você:`,
        `   • ${ctx.workouts.length > 0 ? `${ctx.workouts.length} treinos personalizados` : 'Treinos personalizados'}`,
        `   • Acompanhamento de evolução física`,
        `   • Equipe pronta pra te ajudar`,
        '',
        `Bora começar essa jornada? 💪`,
        '',
        `Qualquer dúvida, é só chamar!`,
        '',
        `_FitFlow — Gestão de Academia_`,
      ].filter(Boolean).join('\n');
    },
  },
  {
    id: 'custom',
    icon: Sparkles,
    label: 'Personalizado',
    description: 'Mensagem livre para o aluno',
    color: 'bg-indigo-50 text-indigo-600',
    enabled: () => true,
    buildMessage: (ctx) => {
      return [
        `👋 Olá *${ctx.firstName}*!`,
        '',
        `[Escreva sua mensagem aqui]`,
        '',
        `_Enviado via FitFlow_`,
      ].join('\n');
    },
  },
];

// ═══════════════════════════════════════════════════════════════
// WhatsApp number formatting
// ═══════════════════════════════════════════════════════════════

/** 11 dígitos = DDD + número → precisa do 55. 12+ dígitos = já tem código do país ou DDI. */
function toWaNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 12 ? digits : `55${digits}`;
}

// ═══════════════════════════════════════════════════════════════

interface WhatsAppModalProps {
  open: boolean;
  onClose: () => void;
  student: Student;
  payments: Payment[];
  assessments: PhysicalAssessment[];
  workouts: Workout[];
}

export default function WhatsAppModal({
  open,
  onClose,
  student,
  payments,
  assessments,
  workouts,
}: WhatsAppModalProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<string>('progress');
  const [customMessage, setCustomMessage] = useState('');

  const firstName = getFirstName(student.name);
  const latestAssessment = assessments[0] || null;
  const latestPayment = payments[0] || undefined;
  const bmi = latestAssessment ? calculateBMI(latestAssessment.weight, latestAssessment.height) : null;
  const bmiCat = bmi ? getBMICategory(bmi) : { label: '—', color: '' };
  const daysSinceVisit = student.last_visit ? daysSince(student.last_visit) : null;

  const ctx: BuildContext = useMemo(() => ({
    student,
    firstName,
    payment: latestPayment,
    assessment: latestAssessment,
    workouts,
    daysSinceVisit,
    bmi,
    bmiLabel: bmiCat.label,
  }), [student, firstName, latestPayment, latestAssessment, workouts, daysSinceVisit, bmi, bmiCat.label]);

  const currentTemplate = templates.find(t => t.id === selectedTemplate) || templates[0];
  const message = selectedTemplate === 'custom'
    ? customMessage || currentTemplate.buildMessage(ctx)
    : currentTemplate.buildMessage(ctx);

  const waNumber = toWaNumber(student.phone);
  const encodedMessage = encodeURIComponent(message);
  const waLink = `https://wa.me/${waNumber}?text=${encodedMessage}`;

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(message);
      toast.success('Mensagem copiada!');
    } catch {
      toast.error('Erro ao copiar');
    }
  }, [message]);

  const handleSend = useCallback(() => {
    window.open(waLink, '_blank', 'noopener,noreferrer');
  }, [waLink]);

  const handleClose = useCallback(() => {
    setCustomMessage('');
    setSelectedTemplate('progress');
    onClose();
  }, [onClose]);

  const enabledTemplateIds = useMemo(
    () => new Set(templates.filter(t => t.enabled(ctx)).map(t => t.id)),
    [ctx]
  );

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Enviar WhatsApp"
      description="Escolha um modelo de mensagem e envie diretamente para o aluno"
      size="lg"
    >
      <div className="grid lg:grid-cols-5 gap-6">
        {/* Template Picker */}
        <div className="lg:col-span-2 space-y-1.5">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Modelos</p>
          {templates.map(t => {
            const Icon = t.icon;
            const isEnabled = enabledTemplateIds.has(t.id);
            return (
              <button
                key={t.id}
                onClick={() => isEnabled && setSelectedTemplate(t.id)}
                disabled={!isEnabled}
                className={cn(
                  'w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all duration-150',
                  selectedTemplate === t.id && isEnabled
                    ? 'bg-indigo-50 border border-indigo-100 shadow-sm'
                    : isEnabled
                      ? 'hover:bg-slate-50 border border-transparent'
                      : 'opacity-40 cursor-not-allowed border border-transparent'
                )}
              >
                <div className={cn('h-9 w-9 rounded-lg flex items-center justify-center flex-shrink-0', t.color)}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-800">{t.label}</p>
                  <p className="text-xs text-slate-400 truncate">
                    {isEnabled ? t.description : `Exige ao menos 7 dias sem visita`}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Preview & Send */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 text-xs font-bold">
                {getInitials(student.name)}
              </div>
              <div>
                <p className="text-sm font-medium text-slate-800">{student.name}</p>
                <p className="text-xs text-slate-400">{student.phone}</p>
              </div>
            </div>
            <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
              WhatsApp
            </span>
          </div>

          <div className="relative rounded-2xl bg-[#e7fdd8] border border-[#c9f0b0] p-4 min-h-[160px]">
            {selectedTemplate === 'custom' ? (
              <textarea
                value={customMessage}
                onChange={e => setCustomMessage(e.target.value)}
                placeholder="Escreva sua mensagem..."
                rows={6}
                className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 resize-none outline-none font-sans leading-relaxed"
                autoFocus
              />
            ) : (
              <pre className="text-sm text-slate-800 font-sans leading-relaxed whitespace-pre-wrap font-[inherit]">
                {message}
              </pre>
            )}
          </div>

          <div className="flex gap-3">
            <Button variant="secondary" size="md" className="flex-1" onClick={handleCopy}>
              <Copy className="h-4 w-4" />
              Copiar
            </Button>
            <Button
              variant="primary"
              size="md"
              className="flex-1 bg-emerald-600 hover:bg-emerald-500 shadow-emerald-200"
              onClick={handleSend}
            >
              <MessageCircle className="h-4 w-4" />
              Abrir WhatsApp
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
