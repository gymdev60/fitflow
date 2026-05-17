import type { Student, Payment, Workout, PhysicalAssessment, HistoryEntry, ActivityEntry, DashboardStats } from '@/types';

export const dashboardStats: DashboardStats = {
  total_students: 142,
  active_students: 118,
  monthly_revenue: 18750,
  pending_payments: 8,
  overdue_count: 3,
  new_this_month: 12,
  birthdays_this_month: 5,
};

export const students: Student[] = [
  { id: '1', name: 'Ana Clara Silva', email: 'ana.silva@email.com', phone: '(11) 98765-4321', avatar_url: null, status: 'active', plan: 'Premium', start_date: '2024-01-15', birth_date: '1995-03-22', notes: 'Prefere treinar pela manhã. Alergia a látex.', last_visit: '2025-06-10T09:30:00', created_at: '2024-01-15T10:00:00' },
  { id: '2', name: 'Bruno Costa', email: 'bruno.costa@email.com', phone: '(11) 97654-3210', avatar_url: null, status: 'active', plan: 'Premium', start_date: '2024-03-01', birth_date: '1988-07-12', notes: 'Lesão no ombro direito — evitar carga alta em supino', last_visit: '2025-06-11T08:15:00', created_at: '2024-03-01T14:30:00' },
  { id: '3', name: 'Carla Mendes', email: 'carla.m@email.com', phone: '(21) 99876-5432', avatar_url: null, status: 'active', plan: 'Basic', start_date: '2024-06-20', birth_date: '1992-11-08', notes: '', last_visit: '2025-06-09T17:45:00', created_at: '2024-06-20T09:00:00' },
  { id: '4', name: 'Daniel Oliveira', email: 'daniel.o@email.com', phone: '(31) 96543-2109', avatar_url: null, status: 'trial', plan: 'Basic', start_date: '2025-06-01', birth_date: '2000-02-14', notes: 'Período experimental — 7 dias', last_visit: '2025-06-11T11:00:00', created_at: '2025-06-01T08:00:00' },
  { id: '5', name: 'Eduarda Santos', email: 'eduarda.s@email.com', phone: '(41) 98765-1098', avatar_url: null, status: 'active', plan: 'Premium', start_date: '2024-02-10', birth_date: '1990-09-05', notes: 'Foco em hipertrofia. Competidora amadora.', last_visit: '2025-06-10T06:30:00', created_at: '2024-02-10T11:30:00' },
  { id: '6', name: 'Felipe Torres', email: 'felipe.t@email.com', phone: '(51) 95432-8765', avatar_url: null, status: 'inactive', plan: 'Basic', start_date: '2024-04-05', birth_date: '1985-06-18', notes: 'Parou há 2 meses. Tentar reativar.', last_visit: '2025-04-15T10:00:00', created_at: '2024-04-05T13:00:00' },
  { id: '7', name: 'Gabriela Lima', email: 'gabi.lima@email.com', phone: '(19) 93210-6543', avatar_url: null, status: 'active', plan: 'Premium', start_date: '2024-05-18', birth_date: '1998-01-30', notes: '', last_visit: '2025-06-11T07:45:00', created_at: '2024-05-18T16:00:00' },
  { id: '8', name: 'Henrique Alves', email: 'henrique.a@email.com', phone: '(27) 98765-4321', avatar_url: null, status: 'active', plan: 'Basic', start_date: '2024-08-12', birth_date: '1979-12-03', notes: 'Recomendação médica para fortalecimento lombar', last_visit: '2025-06-10T14:20:00', created_at: '2024-08-12T09:30:00' },
];

export const payments: Payment[] = [
  { id: 'p1', student_id: '1', student_name: 'Ana Clara Silva', amount: 249, date: '2025-06-01', due_date: '2025-06-10', status: 'paid', method: 'pix', plan_month: 'Junho/2025' },
  { id: 'p2', student_id: '2', student_name: 'Bruno Costa', amount: 249, date: '2025-06-02', due_date: '2025-06-10', status: 'paid', method: 'credit_card', plan_month: 'Junho/2025' },
  { id: 'p3', student_id: '3', student_name: 'Carla Mendes', amount: 149, date: '2025-06-05', due_date: '2025-06-10', status: 'pending', method: 'pix', plan_month: 'Junho/2025' },
  { id: 'p4', student_id: '5', student_name: 'Eduarda Santos', amount: 249, date: '2025-05-28', due_date: '2025-06-10', status: 'paid', method: 'pix', plan_month: 'Junho/2025' },
  { id: 'p5', student_id: '6', student_name: 'Felipe Torres', amount: 149, date: '2025-05-01', due_date: '2025-05-10', status: 'overdue', method: 'transfer', plan_month: 'Maio/2025' },
  { id: 'p6', student_id: '7', student_name: 'Gabriela Lima', amount: 249, date: '2025-06-03', due_date: '2025-06-10', status: 'paid', method: 'cash', plan_month: 'Junho/2025' },
  { id: 'p7', student_id: '8', student_name: 'Henrique Alves', amount: 149, date: '2025-06-01', due_date: '2025-06-10', status: 'pending', method: 'transfer', plan_month: 'Junho/2025' },
];

export const workouts: Record<string, Workout[]> = {
  '1': [
    {
      id: 'w1', student_id: '1', name: 'Treino A — Superiores', type: 'A', created_at: '2025-05-15', updated_at: '2025-06-01',
      exercises: [
        { id: 'e1', name: 'Supino Reto', sets: 4, reps: '8-10', load: '35kg', rest: '60s', notes: 'Controlar excêntrica', order: 1, category: 'Peito' },
        { id: 'e2', name: 'Puxada Alta', sets: 4, reps: '10-12', load: '45kg', rest: '60s', notes: '', order: 2, category: 'Costas' },
        { id: 'e3', name: 'Desenvolvimento', sets: 3, reps: '10-12', load: '20kg', rest: '45s', notes: '', order: 3, category: 'Ombro' },
        { id: 'e4', name: 'Rosca Direta', sets: 3, reps: '12-15', load: '15kg', rest: '45s', notes: '', order: 4, category: 'Bíceps' },
        { id: 'e5', name: 'Tríceps Corda', sets: 3, reps: '12-15', load: '18kg', rest: '45s', notes: '', order: 5, category: 'Tríceps' },
      ]
    },
    {
      id: 'w2', student_id: '1', name: 'Treino B — Inferiores', type: 'B', created_at: '2025-05-15', updated_at: '2025-06-01',
      exercises: [
        { id: 'e6', name: 'Agachamento', sets: 4, reps: '8-10', load: '50kg', rest: '90s', notes: 'Atenção à profundidade', order: 1, category: 'Quadríceps' },
        { id: 'e7', name: 'Leg Press', sets: 3, reps: '10-12', load: '120kg', rest: '60s', notes: '', order: 2, category: 'Quadríceps' },
        { id: 'e8', name: 'Stiff', sets: 3, reps: '10-12', load: '40kg', rest: '60s', notes: '', order: 3, category: 'Posterior' },
        { id: 'e9', name: 'Cadeira Extensora', sets: 3, reps: '12-15', load: '40kg', rest: '45s', notes: '', order: 4, category: 'Quadríceps' },
        { id: 'e10', name: 'Panturrilha', sets: 4, reps: '15-20', load: '80kg', rest: '45s', notes: '', order: 5, category: 'Panturrilha' },
      ]
    },
  ],
  '2': [
    {
      id: 'w3', student_id: '2', name: 'Treino A — Peito e Costas', type: 'A', created_at: '2025-04-10', updated_at: '2025-05-20',
      exercises: [
        { id: 'e11', name: 'Supino Inclinado', sets: 4, reps: '8-10', load: '30kg', rest: '60s', notes: 'Evitar dor no ombro', order: 1, category: 'Peito' },
        { id: 'e12', name: 'Remada Curvada', sets: 4, reps: '10-12', load: '40kg', rest: '60s', notes: '', order: 2, category: 'Costas' },
        { id: 'e13', name: 'Crucifixo', sets: 3, reps: '12-15', load: '12kg', rest: '45s', notes: '', order: 3, category: 'Peito' },
        { id: 'e14', name: 'Pulldown', sets: 3, reps: '12-15', load: '35kg', rest: '45s', notes: '', order: 4, category: 'Costas' },
      ]
    },
  ],
};

export const assessments: Record<string, PhysicalAssessment[]> = {
  '1': [
    { id: 'a1', student_id: '1', date: '2025-06-01', weight: 62.5, height: 167, body_fat: 22, muscle_mass: 28, chest: 88, waist: 68, hip: 94, left_arm: 28, right_arm: 28.5, left_thigh: 52, right_thigh: 53, notes: 'Boa evolução desde a última avaliação. Reduziu 2% de gordura.', photos: [] },
    { id: 'a2', student_id: '1', date: '2025-03-01', weight: 64.2, height: 167, body_fat: 24, muscle_mass: 27, chest: 87, waist: 70, hip: 95, left_arm: 27, right_arm: 27.5, left_thigh: 51, right_thigh: 52, notes: 'Primeira avaliação do ano.', photos: [] },
    { id: 'a3', student_id: '1', date: '2024-11-15', weight: 66.0, height: 167, body_fat: 26, muscle_mass: 26, chest: 86, waist: 72, hip: 96, left_arm: 26, right_arm: 26.5, left_thigh: 50, right_thigh: 51, notes: '', photos: [] },
  ],
};

export const history: Record<string, HistoryEntry[]> = {
  '1': [
    { id: 'h1', student_id: '1', type: 'assessment', title: 'Avaliação Física Realizada', description: 'Peso: 62.5kg • BF: 22% • ↓ 1.7kg desde última avaliação', date: '2025-06-01T14:30:00', metadata: { assessment_id: 'a1' } },
    { id: 'h2', student_id: '1', type: 'workout_change', title: 'Treino Atualizado', description: 'Treino A ajustado — aumentamos carga no supino e reduzimos repetições', date: '2025-06-01T11:00:00', metadata: { workout_id: 'w1' } },
    { id: 'h3', student_id: '1', type: 'payment', title: 'Mensalidade Paga', description: 'R$ 249,00 via Pix — Junho/2025', date: '2025-06-01T09:15:00', metadata: { payment_id: 'p1' } },
    { id: 'h4', student_id: '1', type: 'visit', title: 'Treino Realizado', description: 'Check-in às 07:30 — Treino B (Inferiores)', date: '2025-05-30T07:30:00', metadata: {} },
    { id: 'h5', student_id: '1', type: 'observation', title: 'Observação Adicionada', description: 'Aluna relatou leve desconforto no joelho esquerdo durante agachamento. Reduzir amplitude.', date: '2025-05-28T16:00:00', metadata: {} },
    { id: 'h6', student_id: '1', type: 'visit', title: 'Treino Realizado', description: 'Check-in às 17:00 — Treino A (Superiores)', date: '2025-05-25T17:00:00', metadata: {} },
    { id: 'h7', student_id: '1', type: 'payment', title: 'Mensalidade Paga', description: 'R$ 249,00 via Pix — Maio/2025', date: '2025-05-01T10:00:00', metadata: {} },
    { id: 'h8', student_id: '1', type: 'assessment', title: 'Avaliação Física Realizada', description: 'Peso: 64.2kg • BF: 24% • ↓ 1.8kg', date: '2025-03-01T15:00:00', metadata: { assessment_id: 'a2' } },
    { id: 'h9', student_id: '1', type: 'plan_change', title: 'Plano Alterado', description: 'Mudança de Basic para Premium', date: '2025-02-01T09:00:00', metadata: {} },
    { id: 'h10', student_id: '1', type: 'observation', title: 'Matrícula Realizada', description: 'Aluna iniciou no plano Premium com foco em emagrecimento e definição', date: '2024-01-15T10:00:00', metadata: {} },
  ],
};

export const activities: ActivityEntry[] = [
  { id: 'act1', type: 'payment_received', title: 'Pagamento Recebido', description: 'R$ 249,00 via Pix', student_name: 'Ana Clara Silva', date: '2025-06-11T09:15:00', icon: 'credit-card' },
  { id: 'act2', type: 'new_student', title: 'Nova Aluna', description: 'Plano Basic — Experimental 7 dias', student_name: 'Daniel Oliveira', date: '2025-06-11T08:00:00', icon: 'user-plus' },
  { id: 'act3', type: 'workout_updated', title: 'Treino Atualizado', description: 'Ajuste de carga no Treino A', student_name: 'Bruno Costa', date: '2025-06-10T16:30:00', icon: 'dumbbell' },
  { id: 'act4', type: 'assessment_done', title: 'Avaliação Concluída', description: 'Redução de 2% BF', student_name: 'Ana Clara Silva', date: '2025-06-10T14:00:00', icon: 'clipboard' },
  { id: 'act5', type: 'payment_overdue', title: 'Pagamento Atrasado', description: 'Mai/2025 — R$ 149,00', student_name: 'Felipe Torres', date: '2025-06-10T10:00:00', icon: 'alert-triangle' },
  { id: 'act6', type: 'birthday', title: 'Aniversariante da Semana', description: '32 anos em 14/06', student_name: 'Daniel Oliveira', date: '2025-06-09T09:00:00', icon: 'cake' },
];
