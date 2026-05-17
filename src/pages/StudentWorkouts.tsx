import { useParams, Link } from 'react-router-dom';
import Card, { CardHeader, CardTitle } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import { students, workouts as allWorkouts } from '@/lib/mock-data';
import { ArrowLeft, Dumbbell, Repeat, Clock } from 'lucide-react';

export default function StudentWorkouts() {
  const { id } = useParams<{ id: string }>();
  const student = students.find(s => s.id === id);
  const studentWorkouts = allWorkouts[id || ''] || [];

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
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Treinos</h1>
          <p className="text-sm text-slate-500 mt-0.5">{student.name}</p>
        </div>
      </div>

      {studentWorkouts.map(workout => (
        <Card key={workout.id}>
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Dumbbell className="h-4 w-4" />
              </div>
              <div>
                <CardTitle>{workout.name}</CardTitle>
                <p className="text-xs text-slate-400">{workout.exercises.length} exercícios</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="info" size="sm">{workout.type}</Badge>
              <Button variant="ghost" size="sm">Editar</Button>
            </div>
          </CardHeader>

          <div className="space-y-2">
            {workout.exercises.map((exercise, i) => (
              <div key={exercise.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50/70 hover:bg-slate-50 transition-colors group">
                <div className="h-7 w-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-xs font-medium text-slate-400 flex-shrink-0">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800">{exercise.name}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{exercise.category}</p>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1 bg-white px-2 py-1 rounded-lg border border-slate-100">
                    <Repeat className="h-3 w-3" />{exercise.sets}×{exercise.reps}
                  </span>
                  <span className="flex items-center gap-1 bg-white px-2 py-1 rounded-lg border border-slate-100 font-medium text-slate-700">
                    {exercise.load}
                  </span>
                  <span className="flex items-center gap-1 bg-white px-2 py-1 rounded-lg border border-slate-100">
                    <Clock className="h-3 w-3" />{exercise.rest}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {workout.exercises.some(e => e.notes) && (
            <div className="mt-4 pt-4 border-t border-slate-100">
              <p className="text-xs font-medium text-slate-500 mb-2">Observações:</p>
              {workout.exercises.filter(e => e.notes).map(e => (
                <p key={e.id} className="text-xs text-slate-500 flex items-start gap-1 mb-1">
                  <span className="text-indigo-400 mt-0.5">•</span>
                  <span><strong className="text-slate-600">{e.name}:</strong> {e.notes}</span>
                </p>
              ))}
            </div>
          )}
        </Card>
      ))}

      {studentWorkouts.length === 0 && (
        <EmptyState icon={Dumbbell} title="Nenhum treino cadastrado" description="Crie o primeiro treino para este aluno" action={{ label: 'Criar Treino', onClick: () => {} }} />
      )}
    </div>
  );
}
