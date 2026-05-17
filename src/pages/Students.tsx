import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import NewStudentModal from '@/components/students/NewStudentModal';
import { students as allStudents } from '@/lib/mock-data';
import { filterStudents, countByStatus } from '@/domain/students/filters';
import { getInitials, getStatusLabel } from '@/lib/utils';
import { formatRelative } from '@/lib/date';
import { Search, Plus, ChevronRight, Mail, Users } from 'lucide-react';

export default function Students() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive' | 'trial'>('all');
  const [showNewStudent, setShowNewStudent] = useState(false);

  const filtered = useMemo(
    () => filterStudents(allStudents, statusFilter, search),
    [search, statusFilter]
  );

  const tabs = [
    { key: 'all' as const, label: 'Todos', count: allStudents.length },
    { key: 'active' as const, label: 'Ativos', count: countByStatus(allStudents, 'active') },
    { key: 'trial' as const, label: 'Experimentais', count: countByStatus(allStudents, 'trial') },
    { key: 'inactive' as const, label: 'Inativos', count: countByStatus(allStudents, 'inactive') },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Alunos</h1>
          <p className="text-sm text-slate-500 mt-1">{allStudents.length} alunos cadastrados</p>
        </div>
        <Button size="md" onClick={() => setShowNewStudent(true)}>
          <Plus className="h-4 w-4" />
          Novo Aluno
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="text"
          placeholder="Buscar por nome ou email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full h-10 pl-10 pr-4 text-sm rounded-xl border border-slate-200 bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
        />
      </div>

      <div className="flex gap-1 p-1 bg-slate-100 rounded-xl w-fit">
        {tabs.map(({ key, label, count }) => (
          <button
            key={key}
            onClick={() => setStatusFilter(key)}
            className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all cursor-pointer ${
              statusFilter === key
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {label}
            <span className="ml-1.5 text-xs text-slate-400">{count}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-3">
        {filtered.map(student => (
          <Link key={student.id} to={`/students/${student.id}`} className="block group">
            <Card hover padding="sm" className="flex items-center gap-4">
              <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-slate-600 text-sm font-bold flex-shrink-0">
                {getInitials(student.name)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-slate-800 truncate">{student.name}</p>
                  <Badge variant={student.status === 'active' ? 'success' : student.status === 'trial' ? 'info' : 'default'}>
                    {getStatusLabel(student.status)}
                  </Badge>
                </div>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Mail className="h-3 w-3" />
                    {student.email}
                  </span>
                  {student.last_visit && (
                    <span className="text-xs text-slate-400">
                      Última visita: {formatRelative(student.last_visit)}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={student.plan === 'Premium' ? 'info' : 'default'} size="sm">
                  {student.plan}
                </Badge>
                <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-slate-500 transition-colors" />
              </div>
            </Card>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <EmptyState
          icon={Users}
          title="Nenhum aluno encontrado"
          description="Tente ajustar sua busca ou limpar os filtros"
        />
      )}

      <NewStudentModal
        open={showNewStudent}
        onClose={() => setShowNewStudent(false)}
      />
    </div>
  );
}
