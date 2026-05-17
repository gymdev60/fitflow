import { useState } from 'react';
import { Link } from 'react-router-dom';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import { students, workouts as allWorkouts } from '@/lib/mock-data';
import { formatFull } from '@/lib/date';
import { Dumbbell, ChevronRight, Plus, Clock, Repeat } from 'lucide-react';

export default function Workouts() {
  const [selectedStudent, setSelectedStudent] = useState<string>('all');

  const studentsWithWorkouts = Object.keys(allWorkouts)
    .map(sid => students.find(s => s.id === sid))
    .filter(Boolean);

  const filteredWorkouts = selectedStudent === 'all'
    ? Object.entries(allWorkouts).flatMap(([sid, ws]) => ws.map(w => ({ ...w, student_id: sid })))
    : (allWorkouts[selectedStudent] || []).map(w => ({ ...w, student_id: selectedStudent }));

  const studentMap = new Map(students.map(s => [s.id, s]));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Treinos</h1>
          <p className="text-sm text-slate-500 mt-1">Fichas de treino dos alunos</p>
        </div>
        <Button size="md">
          <Plus className="h-4 w-4" />
          Novo Treino
        </Button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
        <button
          onClick={() => setSelectedStudent('all')}
          className={`px-4 py-2 text-sm font-medium rounded-xl whitespace-nowrap transition-all cursor-pointer ${
            selectedStudent === 'all'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
          }`}
        >
          Todos
        </button>
        {studentsWithWorkouts.map(student => (
          student && (
            <button
              key={student.id}
              onClick={() => setSelectedStudent(student.id)}
              className={`px-4 py-2 text-sm font-medium rounded-xl whitespace-nowrap transition-all cursor-pointer ${
                selectedStudent === student.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
              }`}
            >
              {student.name.split(' ')[0]}
            </button>
          )
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredWorkouts.map(workout => {
          const student = studentMap.get(workout.student_id);
          return (
            <Link key={workout.id} to={`/students/${workout.student_id}/workouts`}>
              <Card hover padding="sm" className="h-full">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                      <Dumbbell className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{workout.name}</p>
                      {student && <p className="text-xs text-slate-400">{student.name}</p>}
                    </div>
                  </div>
                  <Badge variant="info" size="sm">{workout.type}</Badge>
                </div>
                <div className="space-y-2">
                  {workout.exercises.slice(0, 4).map(ex => (
                    <div key={ex.id} className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 truncate flex-1 mr-2">{ex.name}</span>
                      <span className="text-slate-400 flex items-center gap-1 whitespace-nowrap">
                        <Repeat className="h-3 w-3" />{ex.sets}×{ex.reps}
                      </span>
                    </div>
                  ))}
                  {workout.exercises.length > 4 && (
                    <p className="text-xs text-slate-400">+{workout.exercises.length - 4} exercícios</p>
                  )}
                </div>
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Clock className="h-3 w-3" />{formatFull(workout.updated_at)}
                  </span>
                  <ChevronRight className="h-4 w-4 text-slate-300" />
                </div>
              </Card>
            </Link>
          );
        })}
      </div>

      {filteredWorkouts.length === 0 && (
        <EmptyState icon={Dumbbell} title="Nenhum treino cadastrado" description="Crie o primeiro treino para este aluno" />
      )}
    </div>
  );
}
