import { useState, useMemo } from 'react';
import Card, { CardHeader, CardTitle } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import { students, assessments as allAssessments } from '@/lib/mock-data';
import { sortByNewest, toChartData, compareWithPrevious } from '@/domain/assessments/helpers';
import { getInitials, calculateBMI, getBMICategory } from '@/lib/utils';
import { formatFull } from '@/lib/date';
import { ClipboardCheck, Plus, TrendingDown, TrendingUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';

export default function Assessments() {
  const [selectedStudent, setSelectedStudent] = useState<string>('1');

  const studentsWithAssessments = Object.keys(allAssessments)
    .map(sid => students.find(s => s.id === sid))
    .filter(Boolean);

  const newestFirst = useMemo(() => sortByNewest(allAssessments[selectedStudent] || []), [selectedStudent]);
  const chartData = useMemo(() => toChartData(allAssessments[selectedStudent] || []), [selectedStudent]);

  const latest = newestFirst[0] ?? null;
  const previous = newestFirst[1] ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Avaliações Físicas</h1>
          <p className="text-sm text-slate-500 mt-1">Acompanhe a evolução dos alunos</p>
        </div>
        <Button size="md"><Plus className="h-4 w-4" />Nova Avaliação</Button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
        {studentsWithAssessments.map(student => student && (
          <button
            key={student.id}
            onClick={() => setSelectedStudent(student.id)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl whitespace-nowrap transition-all cursor-pointer ${
              selectedStudent === student.id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className={`h-6 w-6 rounded-lg flex items-center justify-center text-xs font-bold ${
              selectedStudent === student.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
            }`}>
              {getInitials(student.name)}
            </div>
            {student.name.split(' ')[0]}
          </button>
        ))}
      </div>

      {latest ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Peso', value: `${latest.weight} kg`, prev: previous ? `${previous.weight} kg` : null },
              { label: 'IMC', value: `${calculateBMI(latest.weight, latest.height)}`, prev: previous ? `${calculateBMI(previous.weight, previous.height)}` : null },
              { label: 'Gordura Corp.', value: `${latest.body_fat}%`, prev: previous ? `${previous.body_fat}%` : null },
              { label: 'Massa Muscular', value: `${latest.muscle_mass} kg`, prev: previous ? `${previous.muscle_mass} kg` : null },
            ].map(({ label, value, prev }) => (
              <Card key={label} padding="sm">
                <p className="text-xs text-slate-400 mb-1">{label}</p>
                <p className="text-xl font-bold text-slate-900">{value}</p>
                {prev && <p className="text-[11px] text-slate-400 mt-0.5">Anterior: {prev}</p>}
              </Card>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle>Evolução do Peso</CardTitle></CardHeader>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6366f1" stopOpacity={0.15} />
                        <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} domain={['dataMin - 2', 'dataMax + 2']} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', fontSize: '13px' }} />
                    <Area type="monotone" dataKey="peso" stroke="#6366f1" strokeWidth={2} fill="url(#weightGradient)" dot={{ fill: '#6366f1', r: 4 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card>
              <CardHeader><CardTitle>Composição Corporal</CardTitle></CardHeader>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', fontSize: '13px' }} />
                    <Line type="monotone" dataKey="gordura" stroke="#f43f5e" strokeWidth={2} dot={{ fill: '#f43f5e', r: 4 }} name="Gordura %" />
                    <Line type="monotone" dataKey="musculo" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981', r: 4 }} name="Massa Muscular (kg)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Medidas Corporais</CardTitle>
              <span className="text-xs text-slate-400">{formatFull(latest.date)}</span>
            </CardHeader>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Peitoral', value: latest.chest },
                { label: 'Cintura', value: latest.waist },
                { label: 'Quadril', value: latest.hip },
                { label: 'Braço Esq.', value: latest.left_arm },
                { label: 'Braço Dir.', value: latest.right_arm },
                { label: 'Coxa Esq.', value: latest.left_thigh },
                { label: 'Coxa Dir.', value: latest.right_thigh },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                  <span className="text-sm text-slate-600">{label}</span>
                  <span className="text-sm font-semibold text-slate-800">{value} cm</span>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader><CardTitle>Histórico de Avaliações</CardTitle></CardHeader>
            <div className="divide-y divide-slate-50">
              {newestFirst.map((assessment, i) => {
                const bmi = calculateBMI(assessment.weight, assessment.height);
                const bmiCat = getBMICategory(bmi);
                const comparison = compareWithPrevious(assessment, newestFirst[i + 1] ?? null);
                return (
                  <div key={assessment.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                    <div>
                      <p className="text-sm font-medium text-slate-800">{formatFull(assessment.date)}</p>
                      <p className="text-xs text-slate-400">{assessment.weight}kg • IMC {bmi} • BF {assessment.body_fat}%</p>
                    </div>
                    <div className="flex items-center gap-3">
                      {comparison.weightDiff !== 0 && (
                        <div className={`flex items-center gap-1 text-xs font-medium ${
                          comparison.weightDiff < 0 ? 'text-emerald-600' : 'text-rose-600'
                        }`}>
                          {comparison.weightDiff < 0 ? <TrendingDown className="h-3 w-3" /> : <TrendingUp className="h-3 w-3" />}
                          {Math.abs(comparison.weightDiff).toFixed(1)}kg
                        </div>
                      )}
                      <Badge variant="info" size="sm">{bmiCat.label}</Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </>
      ) : (
        <EmptyState icon={ClipboardCheck} title="Nenhuma avaliação encontrada" description="Selecione um aluno ou crie uma nova avaliação" />
      )}
    </div>
  );
}
