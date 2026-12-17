import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { AppShell } from '../../components/layout/AppShell'
import { Card } from '../../components/ui/Card'
import { pb } from '../../lib/pbClient'

interface GoalRecord {
  id: string
  status: string
  deadline: string
  progress: number
}

export function AspirantDashboard() {
  const { appUser } = useAuth()
  const [goals, setGoals] = useState<GoalRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!appUser) return
    pb.collection('aspirant_goals')
      .getFullList({ filter: `aspirant = '${appUser.id}'`, sort: 'deadline' })
      .then(data => {
        setGoals(data.map(r => ({
          id: r.id,
          status: r.status as string,
          deadline: r.deadline as string,
          progress: (r.progress as number) || 0,
        })))
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [appUser])

  const total = goals.length
  const completed = goals.filter(g => g.status === 'completed').length
  const inProgress = goals.filter(g => g.status === 'in_progress').length
  const notStarted = goals.filter(g => g.status === 'not_started').length

  const overdue = goals.filter(g => {
    if (!g.deadline || g.status === 'completed') return false
    return g.deadline < new Date().toISOString().slice(0, 10)
  })

  const upcoming = goals
    .filter(g => g.deadline && g.status !== 'completed' && g.deadline >= new Date().toISOString().slice(0, 10))
    .slice(0, 3)

  const avgProgress = total > 0 ? Math.round(goals.reduce((s, g) => s + g.progress, 0) / total) : 0

  return (
    <AppShell title="Dashboard">
      <div className="space-y-4">
        <div>
          <p className="text-lg font-semibold text-stone-900">
            Привет, {appUser?.fullName.split(' ')[0]}
          </p>
          <p className="text-sm text-stone-500">Аспирант</p>
        </div>

        {!loading && (
          <>
            <Card>
              <p className="text-xs font-medium uppercase tracking-wide text-stone-400 mb-3">
                Общий прогресс
              </p>
              <div className="flex items-end gap-2 mb-3">
                <span className="text-4xl font-bold text-stone-900">{avgProgress}%</span>
                <span className="mb-1 text-sm text-stone-500">{completed}/{total} завершено</span>
              </div>
              <div className="h-2 rounded-full bg-stone-200 overflow-hidden">
                <div
                  className="h-2 rounded-full bg-brand-accent transition-all"
                  style={{ width: `${avgProgress}%` }}
                />
              </div>
            </Card>

            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Не начато', value: notStarted, color: 'text-stone-400' },
                { label: 'В работе', value: inProgress, color: 'text-amber-500' },
                { label: 'Готово', value: completed, color: 'text-emerald-500' },
              ].map(({ label, value, color }) => (
                <Card key={label} className="text-center">
                  <p className={`text-2xl font-bold ${color}`}>{value}</p>
                  <p className="text-xs text-stone-400 mt-0.5">{label}</p>
                </Card>
              ))}
            </div>

            {overdue.length > 0 && (
              <Card className="border-red-200 bg-red-50/50">
                <p className="text-xs font-medium text-red-500 mb-2">Просрочено ({overdue.length})</p>
                {overdue.map(g => (
                  <p key={g.id} className="text-xs text-red-400">{g.deadline}</p>
                ))}
              </Card>
            )}

            {upcoming.length > 0 && (
              <Card>
                <p className="text-xs font-medium text-stone-400 mb-2">Ближайшие дедлайны</p>
                {upcoming.map(g => (
                  <p key={g.id} className="text-xs text-stone-500">{g.deadline}</p>
                ))}
              </Card>
            )}
          </>
        )}
      </div>
    </AppShell>
  )
}
