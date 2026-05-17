import { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import Card, { CardHeader, CardTitle } from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import { students, assessments as allAssessments } from '@/lib/mock-data';
import { sortByNewest, toChartData, compareWithPrevious } from '@/domain/assessments/helpers';
import { calculateBMI, getBMICategory } from '@/lib/utils';
import { formatFull } from '@/lib/date';
import { ArrowLeft, ClipboardCheck, TrendingDown, TrendingUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function StudentAssessments() {
  const { id } = useParams<{ id: string }>();
  const student = students.find(s => s.id === id);

  const newestFirst = useMemo(() => sortByNewest(allAssessments[id || ''] || []), [id]);
  const chartData = useMemo(() => toChartData(allAssessments[id || ''] || []), [id]);

  if (!student) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-500">Aluno não encontrado</p>
        <Link to="/students" className="text-indigo-600 text-sm mt-2 inline-block font-medium">Voltar</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to={`/students/${id}`} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Avaliações</h1>
          <p className="text-sm text-slate-500 mt-0.5">{student.name}</p>
        </div>
      </div>

      {chartData.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Evolução do Peso</CardTitle></CardHeader>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.15} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', fontSize: '13px' }} />
                <Area type="monotone" dataKey="peso" stroke="#6366f1" strokeWidth={2} fill="url(#weightGrad)" dot={{ fill: '#6366f1', r: 4 }} name="Peso (kg)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      <div className="space-y-3">
        {newestFirst.map((assessment, i) => {
          const bmi = calculateBMI(assessment.weight, assessment.height);
          const bmiCat = getBMICategory(bmi);
          const comparison = compareWithPrevious(assessment, newestFirst[i + 1] ?? null);

          return (
            <Card key={assessment.id} padding="sm">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="h-8 w-8 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center">
                    <ClipboardCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{formatFull(assessment.date)}</p>
                    {comparison.weightDiff !== 0 && (
                      <div className={`flex items-center gap-1 text-xs font-medium ${
                        comparison.weightDiff < 0 ? 'text-emerald-600' : 'text-rose-600'
                      }`}>
                        {comparison.weightDiff < 0 ? <TrendingDown className="h-3 w-3" /> : <TrendingUp className="h-3 w-3" />}
                        {Math.abs(comparison.weightDiff).toFixed(1)}kg vs anterior
                      </div>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <p className="text-[11px] text-slate-400">Peso</p>
                    <p className="text-sm font-semibold text-slate-800">{assessment.weight} kg</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">IMC</p>
                    <p className="text-sm font-semibold text-slate-800">{bmi} <span className={`text-xs ${bmiCat.color}`}>({bmiCat.label})</span></p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">Gordura Corp.</p>
                    <p className="text-sm font-semibold text-slate-800">{assessment.body_fat}%</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">Massa Muscular</p>
                    <p className="text-sm font-semibold text-slate-800">{assessment.muscle_mass} kg</p>
                  </div>
                </div>
                {assessment.notes && (
                  <p className="text-xs text-slate-500 mt-3 p-2 bg-slate-50 rounded-lg">{assessment.notes}</p>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {newestFirst.length === 0 && (
        <EmptyState icon={ClipboardCheck} title="Nenhuma avaliação encontrada" description="Registre a primeira avaliação deste aluno" />
      )}
    </div>
  );
}
