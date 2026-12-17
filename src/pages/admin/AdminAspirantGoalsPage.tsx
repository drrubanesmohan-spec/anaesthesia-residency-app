import { useEffect, useState, useCallback } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { AppShell } from '../../components/layout/AppShell'
import { Spinner } from '../../components/ui/Spinner'
import { pb } from '../../lib/pbClient'
import { cn } from '../../lib/utils'
import { AspirantGoalsPage } from '../aspirant/AspirantGoalsPage'

interface AspirantUser {
  id: string
  full_name: string
  email: string
}

interface GoalSummary {
  total: number
  completed: number
  in_progress: number
  overdue: number
  avgProgress: number
}

export function AdminAspirantGoalsPage() {
  const [aspirants, setAspirants] = useState<(AspirantUser & { summary: GoalSummary })[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const users = await pb.collection('users').getFullList({
        filter: `role = 'aspirant'`,
        sort: 'full_name',
      })
      const goals = await pb.collection('aspirant_goals').getFullList({ sort: 'deadline' })
      const today = new Date().toISOString().slice(0, 10)

      const list = users.map(u => {
        const userGoals = goals.filter(g => g.aspirant === u.id)
        const total = userGoals.length
        const completed = userGoals.filter(g => g.status === 'completed').length
        const in_progress = userGoals.filter(g => g.status === 'in_progress').length
        const overdue = userGoals.filter(g => g.status !== 'completed' && g.deadline && (g.deadline as string) < today).length
        const avgProgress = total > 0 ? Math.round(userGoals.reduce((s, g) => s + ((g.progress as number) || 0), 0) / total) : 0

        return {
          id: u.id,
          full_name: u.full_name as string,
          email: u.email as string,
          summary: { total, completed, in_progress, overdue, avgProgress },
        }
      })
      setAspirants(list)
    } catch { /* ignore */ }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  if (loading) return (
    <AppShell title="Аспиранты — Цели">
      <div className="flex justify-center pt-16"><Spinner /></div>
    </AppShell>
  )

  if (aspirants.length === 0) return (
    <AppShell title="Аспиранты — Цели">
      <p className="text-center text-sm text-stone-400 py-8 italic">
        Нет аспирантов. Создайте пользователя с ролью «aspirant» в PocketBase.
      </p>
    </AppShell>
  )

  return (
    <AppShell title="Аспиранты — Цели">
      <div className="space-y-3">
        {aspirants.map(a => {
          const open = expanded === a.id
          const s = a.summary
          return (
            <div key={a.id} className="rounded-2xl border border-stone-200 overflow-hidden">
              <button
                onClick={() => setExpanded(open ? null : a.id)}
                className="w-full flex items-center justify-between px-4 py-3 bg-stone-50 hover:bg-stone-100 transition-colors"
              >
                <div className="text-left">
                  <p className="text-sm font-semibold text-stone-800">{a.full_name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] text-stone-400">{s.total} целей</span>
                    <span className="text-[10px] text-emerald-500">{s.completed} готово</span>
                    {s.overdue > 0 && <span className="text-[10px] text-red-500">{s.overdue} просрочено</span>}
                    <span className="text-[10px] text-stone-400">{s.avgProgress}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-32 rounded-full bg-stone-200 overflow-hidden">
                    <div className="h-1.5 rounded-full bg-brand-accent" style={{ width: `${s.avgProgress}%` }} />
                  </div>
                </div>
                <div className={cn('text-stone-400')}>
                  {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </div>
              </button>

              {open && (
                <div className="border-t border-stone-100">
                  <AspirantGoalsPage aspirantId={a.id} />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </AppShell>
  )
}
