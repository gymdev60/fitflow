import { useState, useMemo } from 'react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import NewPaymentModal from '@/components/payments/NewPaymentModal';
import { payments as allPayments } from '@/lib/mock-data';
import { sumPaymentsThisMonth, sumPending, sumOverdue } from '@/domain/payments/helpers';
import { formatCurrency, getStatusLabel } from '@/lib/utils';
import { formatFull } from '@/lib/date';
import { CreditCard, Plus, DollarSign, CheckCircle, Clock, AlertTriangle } from 'lucide-react';

export default function Payments() {
  const [filter, setFilter] = useState<'all' | 'paid' | 'pending' | 'overdue'>('all');
  const [showNewPayment, setShowNewPayment] = useState(false);

  const filtered = allPayments.filter(p => filter === 'all' || p.status === filter);

  const summary = useMemo(() => ({
    total: sumPaymentsThisMonth(allPayments),
    pending: sumPending(allPayments),
    overdue: sumOverdue(allPayments),
  }), []);

  const tabs = [
    { key: 'all' as const, label: 'Todos', icon: CreditCard },
    { key: 'paid' as const, label: 'Pagos', icon: CheckCircle },
    { key: 'pending' as const, label: 'Pendentes', icon: Clock },
    { key: 'overdue' as const, label: 'Atrasados', icon: AlertTriangle },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Financeiro</h1>
          <p className="text-sm text-slate-500 mt-1">Gerencie as mensalidades</p>
        </div>
        <Button size="md" onClick={() => setShowNewPayment(true)}>
          <Plus className="h-4 w-4" />
          Registrar Pagamento
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <Card padding="sm">
          <div className="flex items-center gap-2 mb-2">
            <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle className="h-4 w-4" />
            </div>
            <span className="text-xs text-slate-400">Recebido (mês)</span>
          </div>
          <p className="text-xl font-bold text-slate-900">{formatCurrency(summary.total)}</p>
        </Card>
        <Card padding="sm">
          <div className="flex items-center gap-2 mb-2">
            <div className="h-8 w-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="h-4 w-4" />
            </div>
            <span className="text-xs text-slate-400">A Receber</span>
          </div>
          <p className="text-xl font-bold text-slate-900">{formatCurrency(summary.pending)}</p>
        </Card>
        <Card padding="sm" className="col-span-2 sm:col-span-1">
          <div className="flex items-center gap-2 mb-2">
            <div className="h-8 w-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <span className="text-xs text-slate-400">Atrasado</span>
          </div>
          <p className="text-xl font-bold text-red-600">{formatCurrency(summary.overdue)}</p>
        </Card>
      </div>

      <div className="flex gap-1 p-1 bg-slate-100 rounded-xl w-fit overflow-x-auto">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`flex items-center gap-1.5 px-4 py-1.5 text-sm font-medium rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              filter === key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      <Card padding="none">
        <div className="divide-y divide-slate-50">
          {filtered.map(payment => (
            <div key={payment.id} className="flex items-center justify-between p-4 hover:bg-slate-50/50 transition-colors">
              <div className="flex items-center gap-4">
                <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${
                  payment.status === 'paid' ? 'bg-emerald-50 text-emerald-600' :
                  payment.status === 'pending' ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-600'
                }`}>
                  <DollarSign className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">{payment.student_name}</p>
                  <p className="text-xs text-slate-400">{payment.plan_month} • {formatFull(payment.date)}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-800">{formatCurrency(payment.amount)}</p>
                  <p className="text-xs text-slate-400 capitalize">{payment.method.split('_').join(' ')}</p>
                </div>
                <Badge variant={payment.status === 'paid' ? 'success' : payment.status === 'pending' ? 'warning' : 'danger'} size="sm">
                  {getStatusLabel(payment.status)}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {filtered.length === 0 && (
        <EmptyState icon={CreditCard} title="Nenhum pagamento encontrado" description="Tente ajustar o filtro" />
      )}

      <NewPaymentModal
        open={showNewPayment}
        onClose={() => setShowNewPayment(false)}
      />
    </div>
  );
}
