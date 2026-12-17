import { useEffect, useState, useCallback } from 'react'
import { Plus, X, ChevronDown, ChevronUp, Check } from 'lucide-react'
import { AppShell } from '../../components/layout/AppShell'
import { Spinner } from '../../components/ui/Spinner'
import { pb } from '../../lib/pbClient'
import { useAuth } from '../../context/AuthContext'
import { cn } from '../../lib/utils'

interface Milestone {
  id: string
  goal: string
  title: string
  done: boolean
  due_date: string
  sort: number
}

interface Goal {
  id: string
  aspirant: string
  title: string
  description: string
  start_date: string
  deadline: string
  completed_at: string
  status: 'not_started' | 'in_progress' | 'completed'
  progress: number
  sort: number
  milestones: Milestone[]
}

const STATUS_LABELS: Record<Goal['status'], string> = {
  not_started: 'Не начато',
  in_progress: 'В работе',
  completed: 'Завершено',
}

const STATUS_COLORS: Record<Goal['status'], string> = {
  not_started: 'bg-stone-200/60 text-stone-600',
  in_progress: 'bg-amber-500/20 text-amber-600',
  completed: 'bg-emerald-500/20 text-emerald-600',
}

function GoalModal({
  goal,
  aspirantId,
  userId,
  onClose,
  onSaved,
}: {
  goal?: Goal
  aspirantId: string
  userId: string
  onClose: () => void
  onSaved: () => void
}) {
  const [title, setTitle] = useState(goal?.title || '')
  const [description, setDescription] = useState(goal?.description || '')
  const [startDate, setStartDate] = useState(goal?.start_date || '')
  const [deadline, setDeadline] = useState(goal?.deadline || '')
  const [status, setStatus] = useState<Goal['status']>(goal?.status || 'not_started')
  const [progress, setProgress] = useState(goal?.progress || 0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function submit() {
    if (!title.trim()) { setError('Название обязательно'); return }
    setSaving(true)
    try {
      const data = {
        aspirant: aspirantId,
        title: title.trim(),
        description: description.trim(),
        start_date: startDate,
        deadline,
        status,
        progress,
        completed_at: status === 'completed' ? (goal?.completed_at || new Date().toISOString().slice(0, 10)) : '',
        created_by: goal ? undefined : userId,
      }
      if (goal) {
        await pb.collection('aspirant_goals').update(goal.id, data)
      } else {
        await pb.collection('aspirant_goals').create(data)
      }
      onSaved()
      onClose()
    } catch (e) {
      setError((e as Error).message)
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-t-3xl bg-white p-5 pb-10 space-y-4 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-stone-900">{goal ? 'Редактировать цель' : 'Новая цель'}</span>
          <button onClick={onClose} className="text-stone-400 hover:text-stone-700"><X size={18} /></button>
        </div>

        <input
          autoFocus
          placeholder="Название цели"
          value={title}
          onChange={e => setTitle(e.target.value)}
          className="w-full rounded-xl bg-stone-100 px-4 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 outline-none focus:ring-1 focus:ring-brand-accent"
        />

        <textarea
          placeholder="Описание (необязательно)"
          value={description}
          onChange={e => setDescription(e.target.value)}
          rows={2}
          className="w-full rounded-xl bg-stone-100 px-4 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 outline-none focus:ring-1 focus:ring-brand-accent resize-none"
        />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-xs text-stone-400 px-1 mb-1">Начало</p>
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="w-full rounded-xl bg-stone-100 px-4 py-2.5 text-sm text-stone-900 outline-none"
            />
          </div>
          <div>
            <p className="text-xs text-stone-400 px-1 mb-1">Дедлайн</p>
            <input
              type="date"
              value={deadline}
              onChange={e => setDeadline(e.target.value)}
              className="w-full rounded-xl bg-stone-100 px-4 py-2.5 text-sm text-stone-900 outline-none"
            />
          </div>
        </div>

        <div>
          <p className="text-xs text-stone-400 px-1 mb-1">Статус</p>
          <div className="flex gap-2">
            {(['not_started', 'in_progress', 'completed'] as const).map(s => (
              <button
                key={s}
                onClick={() => {
                  setStatus(s)
                  if (s === 'completed') setProgress(100)
                  if (s === 'not_started') setProgress(0)
                }}
                className={cn(
                  'flex-1 rounded-xl py-2 text-xs font-medium transition-colors',
                  status === s ? STATUS_COLORS[s] + ' ring-1 ring-current' : 'bg-stone-100 text-stone-400'
                )}
              >
                {STATUS_LABELS[s]}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs text-stone-400 px-1 mb-1">Прогресс: {progress}%</p>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={progress}
            onChange={e => {
              const v = Number(e.target.value)
              setProgress(v)
              if (v === 100) setStatus('completed')
              else if (v > 0) setStatus('in_progress')
              else setStatus('not_started')
            }}
            className="w-full accent-brand-accent"
          />
        </div>

        {error && <p className="text-sm text-red-500 px-1">{error}</p>}

        <button
          onClick={submit}
          disabled={saving}
          className="w-full rounded-xl bg-brand-accent py-3 text-sm font-semibold text-white disabled:opacity-40"
        >
          {saving ? 'Сохранение…' : goal ? 'Сохранить' : 'Создать'}
        </button>
      </div>
    </div>
  )
}

function MilestoneItem({
  milestone,
  onToggle,
  onDelete,
}: {
  milestone: Milestone
  onToggle: () => void
  onDelete: () => void
}) {
  return (
    <div className="flex items-center gap-2 px-3 py-1.5">
      <button onClick={onToggle} className={cn(
        'flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors',
        milestone.done ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-stone-300 text-transparent hover:border-emerald-300'
      )}>
        <Check size={12} />
      </button>
      <span className={cn('flex-1 text-xs', milestone.done ? 'text-stone-400 line-through' : 'text-stone-700')}>
        {milestone.title}
      </span>
      {milestone.due_date && (
        <span className="text-[10px] text-stone-400">{milestone.due_date}</span>
      )}
      <button onClick={onDelete} className="text-stone-300 hover:text-red-400"><X size={12} /></button>
    </div>
  )
}

function GoalCard({
  goal,
  onEdit,
  onReload,
  canEdit,
}: {
  goal: Goal
  onEdit: () => void
  onReload: () => void
  canEdit: boolean
}) {
  const [expanded, setExpanded] = useState(false)
  const [newMilestone, setNewMilestone] = useState('')
  const [addingMs, setAddingMs] = useState(false)

  const isOverdue = goal.deadline && goal.status !== 'completed' && goal.deadline < new Date().toISOString().slice(0, 10)
  const doneMs = goal.milestones.filter(m => m.done).length
  const totalMs = goal.milestones.length

  async function toggleMilestone(ms: Milestone) {
    await pb.collection('aspirant_milestones').update(ms.id, { done: !ms.done })
    onReload()
  }

  async function deleteMilestone(id: string) {
    await pb.collection('aspirant_milestones').delete(id)
    onReload()
  }

  async function addMs() {
    if (!newMilestone.trim()) return
    setAddingMs(true)
    await pb.collection('aspirant_milestones').create({
      goal: goal.id,
      title: newMilestone.trim(),
      done: false,
      sort: totalMs + 1,
    })
    setNewMilestone('')
    setAddingMs(false)
    onReload()
  }

  return (
    <div className={cn('rounded-2xl border overflow-hidden', isOverdue ? 'border-red-200' : 'border-stone-200')}>
      <button
        onClick={() => setExpanded(v => !v)}
        className="w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-stone-50 transition-colors"
      >
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-stone-900 leading-tight">{goal.title}</p>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full', STATUS_COLORS[goal.status])}>
              {STATUS_LABELS[goal.status]}
            </span>
            {goal.deadline && (
              <span className={cn('text-[10px]', isOverdue ? 'text-red-500 font-medium' : 'text-stone-400')}>
                до {goal.deadline}
              </span>
            )}
            {totalMs > 0 && (
              <span className="text-[10px] text-stone-400">{doneMs}/{totalMs} этапов</span>
            )}
          </div>
          <div className="mt-2 h-1.5 rounded-full bg-stone-200 overflow-hidden">
            <div
              className={cn('h-1.5 rounded-full transition-all', goal.status === 'completed' ? 'bg-emerald-500' : 'bg-brand-accent')}
              style={{ width: `${goal.progress}%` }}
            />
          </div>
        </div>
        <div className="shrink-0 mt-1 text-stone-400">
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-stone-100 px-4 py-3 space-y-3">
          {goal.description && (
            <p className="text-xs text-stone-500">{goal.description}</p>
          )}

          {goal.milestones.length > 0 && (
            <div className="rounded-xl bg-stone-50 overflow-hidden divide-y divide-stone-100">
              {goal.milestones.map(ms => (
                <MilestoneItem
                  key={ms.id}
                  milestone={ms}
                  onToggle={() => toggleMilestone(ms)}
                  onDelete={() => deleteMilestone(ms.id)}
                />
              ))}
            </div>
          )}

          {canEdit && (
            <div className="flex gap-2">
              <input
                placeholder="Новый этап…"
                value={newMilestone}
                onChange={e => setNewMilestone(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addMs()}
                className="flex-1 rounded-xl bg-stone-100 px-3 py-2 text-xs text-stone-900 placeholder:text-stone-400 outline-none"
              />
              <button
                onClick={addMs}
                disabled={addingMs || !newMilestone.trim()}
                className="rounded-xl bg-brand-accent px-3 py-2 text-xs font-medium text-white disabled:opacity-40"
              >
                <Plus size={14} />
              </button>
            </div>
          )}

          {canEdit && (
            <button onClick={onEdit} className="text-xs text-brand-accent hover:underline">
              Редактировать цель
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export function AspirantGoalsPage({ aspirantId }: { aspirantId?: string }) {
  const { appUser } = useAuth()
  const targetId = aspirantId || appUser?.id || ''
  const canEdit = appUser?.role === 'admin' || appUser?.role === 'supervisor' || appUser?.id === targetId

  const [goals, setGoals] = useState<Goal[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Goal | 'new' | null>(null)
  const [filter, setFilter] = useState<'all' | Goal['status']>('all')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [gData, mData] = await Promise.all([
        pb.collection('aspirant_goals').getFullList({ filter: `aspirant = '${targetId}'`, sort: 'sort,deadline' }),
        pb.collection('aspirant_milestones').getFullList({ sort: 'sort' }),
      ])
      const milestones = mData.map(m => ({
        id: m.id,
        goal: m.goal as string,
        title: m.title as string,
        done: m.done as boolean,
        due_date: (m.due_date as string) || '',
        sort: (m.sort as number) || 0,
      }))
      setGoals(gData.map(g => ({
        id: g.id,
        aspirant: g.aspirant as string,
        title: g.title as string,
        description: (g.description as string) || '',
        start_date: (g.start_date as string) || '',
        deadline: (g.deadline as string) || '',
        completed_at: (g.completed_at as string) || '',
        status: g.status as Goal['status'],
        progress: (g.progress as number) || 0,
        sort: (g.sort as number) || 0,
        milestones: milestones.filter(m => m.goal === g.id),
      })))
    } catch { /* ignore */ }
    setLoading(false)
  }, [targetId])

  useEffect(() => { load() }, [load])

  const filtered = filter === 'all' ? goals : goals.filter(g => g.status === filter)

  if (loading) return (
    <AppShell title="Задачи и цели">
      <div className="flex justify-center pt-16"><Spinner /></div>
    </AppShell>
  )

  return (
    <AppShell title="Задачи и цели">
      <div className="space-y-4">
        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {(['all', 'not_started', 'in_progress', 'completed'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                'shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors',
                filter === f ? 'bg-brand-accent text-white' : 'bg-stone-100 text-stone-500 hover:text-stone-900'
              )}
            >
              {f === 'all' ? `Все (${goals.length})` : `${STATUS_LABELS[f]} (${goals.filter(g => g.status === f).length})`}
            </button>
          ))}
        </div>

        {canEdit && (
          <button
            onClick={() => setEditing('new')}
            className="flex items-center gap-2 w-full justify-center rounded-xl border border-dashed border-stone-300 py-3 text-sm text-stone-400 hover:text-stone-600 hover:border-stone-400 transition-colors"
          >
            <Plus size={14} /> Добавить цель
          </button>
        )}

        {filtered.length === 0 ? (
          <p className="text-center text-sm text-stone-400 py-8 italic">Нет целей</p>
        ) : (
          filtered.map(g => (
            <GoalCard
              key={g.id}
              goal={g}
              onEdit={() => setEditing(g)}
              onReload={load}
              canEdit={canEdit}
            />
          ))
        )}
      </div>

      {editing && (
        <GoalModal
          goal={editing === 'new' ? undefined : editing}
          aspirantId={targetId}
          userId={appUser?.id || ''}
          onClose={() => setEditing(null)}
          onSaved={load}
        />
      )}
    </AppShell>
  )
}
