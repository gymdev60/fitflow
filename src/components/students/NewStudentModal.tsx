import { useCallback, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';

function buildCreateStudentSchema(todayStr: string) {
  return z.object({
    name: z.string().min(3, 'Nome deve ter pelo menos 3 caracteres'),
    email: z.string().email('Email inválido').min(1, 'Email é obrigatório'),
    phone: z.string().min(10, 'Telefone deve ter pelo menos 10 dígitos'),
    plan: z.enum(['Basic', 'Premium']),
    birth_date: z
      .string()
      .min(1, 'Data de nascimento é obrigatória')
      .refine(d => d <= todayStr, { message: 'Data de nascimento não pode ser no futuro' }),
    notes: z.string().max(300, 'Máximo de 300 caracteres').optional(),
  });
}

type CreateStudentForm = z.infer<ReturnType<typeof buildCreateStudentSchema>>;

interface NewStudentModalProps {
  open: boolean;
  onClose: () => void;
}

export default function NewStudentModal({ open, onClose }: NewStudentModalProps) {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const schema = useMemo(() => buildCreateStudentSchema(todayStr), [todayStr]);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<CreateStudentForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      plan: 'Basic',
      birth_date: '',
      notes: '',
    },
  });

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  const onSubmit = async (data: CreateStudentForm) => {
    await new Promise(r => setTimeout(r, 500));
    toast.success(`${data.name} cadastrado(a) com sucesso!`);
    reset();
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Novo Aluno"
      description="Preencha os dados para cadastrar um novo aluno"
      size="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Nome completo"
          id="name"
          placeholder="Ex: Ana Clara Silva"
          {...register('name')}
          error={errors.name?.message}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Email"
            id="email"
            type="email"
            placeholder="ana@email.com"
            {...register('email')}
            error={errors.email?.message}
          />
          <Input
            label="Telefone"
            id="phone"
            placeholder="(11) 98765-4321"
            {...register('phone')}
            error={errors.phone?.message}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Plano"
            id="plan"
            options={[
              { value: 'Basic', label: 'Basic — R$ 149/mês' },
              { value: 'Premium', label: 'Premium — R$ 249/mês' },
            ]}
            {...register('plan')}
            error={errors.plan?.message}
          />
          <Input
            label="Data de nascimento"
            id="birth_date"
            type="date"
            max={todayStr}
            {...register('birth_date')}
            error={errors.birth_date?.message}
          />
        </div>

        <Input
          label="Observações (opcional)"
          id="notes"
          placeholder="Alergias, lesões, preferências..."
          {...register('notes')}
          error={errors.notes?.message}
          hint="Visível apenas para a equipe da academia"
        />

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={handleClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button type="submit" loading={isSubmitting}>
            Criar Aluno
          </Button>
        </div>
      </form>
    </Modal>
  );
}
