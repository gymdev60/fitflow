import { useCallback, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import { students } from '@/lib/mock-data';

const studentOptions = [
  { value: '', label: 'Selecionar aluno...' },
  ...students
    .filter(s => s.status === 'active' || s.status === 'trial')
    .map(s => ({ value: s.id, label: `${s.name} — ${s.plan}` })),
];

const methodOptions = [
  { value: 'pix', label: 'Pix' },
  { value: 'credit_card', label: 'Cartão de Crédito' },
  { value: 'cash', label: 'Dinheiro' },
  { value: 'transfer', label: 'Transferência' },
];

const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

function buildMonthOptions(now: Date) {
  const result: { value: string; label: string }[] = [];
  // -1 (mês anterior), 0 (atual), +1, +2
  for (let i = -1; i <= 2; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    result.push({ value: `${MONTHS[d.getMonth()]}/${d.getFullYear()}`, label: `${MONTHS[d.getMonth()]}/${d.getFullYear()}` });
  }
  return result;
}

function buildCreatePaymentSchema(todayStr: string) {
  return z.object({
    student_id: z.string().min(1, 'Selecione um aluno'),
    amount: z
      .string()
      .min(1, 'Valor é obrigatório')
      .refine(v => !isNaN(Number(v.replace(',', '.'))) && Number(v.replace(',', '.')) > 0, {
        message: 'Valor deve ser maior que zero',
      }),
    method: z.enum(['pix', 'credit_card', 'cash', 'transfer']),
    date: z.string().min(1, 'Data é obrigatória').refine(d => d <= todayStr, {
      message: 'Data não pode ser no futuro',
    }),
    plan_month: z.string().min(1, 'Mês de referência é obrigatório'),
  });
}

type CreatePaymentForm = z.infer<ReturnType<typeof buildCreatePaymentSchema>>;

interface NewPaymentModalProps {
  open: boolean;
  onClose: () => void;
}

export default function NewPaymentModal({ open, onClose }: NewPaymentModalProps) {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const schema = useMemo(() => buildCreatePaymentSchema(todayStr), [todayStr]);
  const monthOptions = useMemo(() => buildMonthOptions(new Date()), []);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<CreatePaymentForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      student_id: '',
      amount: '',
      method: 'pix',
      date: todayStr,
      plan_month: monthOptions[1]?.value ?? '', // índice 1 = mês atual
    },
  });

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  const onSubmit = async (data: CreatePaymentForm) => {
    const student = students.find(s => s.id === data.student_id);
    await new Promise(r => setTimeout(r, 500));
    toast.success(
      `Pagamento de ${Number(data.amount.replace(',', '.')).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} registrado${student ? ` para ${student.name.split(' ')[0]}` : ''}`
    );
    reset();
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Registrar Pagamento"
      description="Registre uma nova mensalidade recebida"
      size="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Select
          label="Aluno"
          id="student_id"
          options={studentOptions}
          {...register('student_id')}
          error={errors.student_id?.message}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Valor (R$)"
            id="amount"
            placeholder="149,00"
            inputMode="decimal"
            {...register('amount')}
            error={errors.amount?.message}
          />
          <Select
            label="Método"
            id="method"
            options={methodOptions}
            {...register('method')}
            error={errors.method?.message}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Data do pagamento"
            id="date"
            type="date"
            max={todayStr}
            {...register('date')}
            error={errors.date?.message}
          />
          <Select
            label="Mês de referência"
            id="plan_month"
            options={[{ value: '', label: 'Selecionar mês...' }, ...monthOptions]}
            {...register('plan_month')}
            error={errors.plan_month?.message}
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={handleClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button type="submit" loading={isSubmitting}>
            Registrar
          </Button>
        </div>
      </form>
    </Modal>
  );
}
