import { useEffect, useState, useCallback, useRef } from 'react'
import { AppShell } from '../../components/layout/AppShell'
import { Spinner } from '../../components/ui/Spinner'
import { pb } from '../../lib/pbClient'
import { useAuth } from '../../context/AuthContext'
import { cn } from '../../lib/utils'

interface Goal {
  id: string
  title: string
  start_date: string
  deadline: string
  status: 'not_started' | 'in_progress' | 'completed'
  progress: number
}

const STATUS_BAR_COLORS: Record<Goal['status'], string> = {
  not_started: 'bg-stone-300',
  in_progress: 'bg-amber-400',
  completed: 'bg-emerald-500',
}

const STATUS_FILL_COLORS: Record<Goal['status'], string> = {
  not_started: 'bg-stone-400',
  in_progress: 'bg-amber-600',
  completed: 'bg-emerald-600',
}

function monthsBetween(start: Date, end: Date): { label: string; year: number; month: number }[] {
  const months: { label: string; year: number; month: number }[] = []
  const cur = new Date(start.getFullYear(), start.getMonth(), 1)
  const last = new Date(end.getFullYear(), end.getMonth(), 1)
  const fmt = new Intl.DateTimeFormat('ru-RU', { month: 'short' })
  while (cur <= last) {
    months.push({ label: fmt.format(cur), year: cur.getFullYear(), month: cur.getMonth() })
    cur.setMonth(cur.getMonth() + 1)
  }
  return months
}

function dayOffset(date: Date, rangeStart: Date, totalDays: number): number {
  const diff = (date.getTime() - rangeStart.getTime()) / 86400000
  return Math.max(0, Math.min(100, (diff / totalDays) * 100))
}

export function AspirantGanttPage({ aspirantId }: { aspirantId?: string }) {
  const { appUser } = useAuth()
  const targetId = aspirantId || appUser?.id || ''
  const scrollRef = useRef<HTMLDivElement>(null)

  const [goals, setGoals] = useState<Goal[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await pb.collection('aspirant_goals').getFullList({
        filter: `aspirant = '${targetId}'`,
        sort: 'start_date,deadline',
      })
      setGoals(data.map(g => ({
        id: g.id,
        title: g.title as string,
        start_date: (g.start_date as string) || '',
        deadline: (g.deadline as string) || '',
        status: g.status as Goal['status'],
        progress: (g.progress as number) || 0,
      })))
    } catch { /* ignore */ }
    setLoading(false)
  }, [targetId])

  useEffect(() => { load() }, [load])

  if (loading) return (
    <AppShell title="Диаграмма Ганта">
      <div className="flex justify-center pt-16"><Spinner /></div>
    </AppShell>
  )

  if (goals.length === 0) return (
    <AppShell title="Диаграмма Ганта">
      <p className="text-center text-sm text-stone-400 py-8 italic">Нет целей для отображения</p>
    </AppShell>
  )

  // Compute range
  const dates = goals.flatMap(g => [g.start_date, g.deadline].filter(Boolean))
  const today = new Date().toISOString().slice(0, 10)
  if (dates.length === 0) dates.push(today)

  const rangeStartDate = new Date(Math.min(...dates.map(d => new Date(d).getTime())) - 30 * 86400000)
  const rangeEndDate = new Date(Math.max(...dates.map(d => new Date(d).getTime())) + 30 * 86400000)
  const totalDays = (rangeEndDate.getTime() - rangeStartDate.getTime()) / 86400000
  const months = monthsBetween(rangeStartDate, rangeEndDate)
  const todayOffset = dayOffset(new Date(), rangeStartDate, totalDays)

  const chartWidth = Math.max(months.length * 80, 600)

  return (
    <AppShell title="Диаграмма Ганта">
      <div ref={scrollRef} className="overflow-x-auto -mx-4 px-4 pb-4">
        <div style={{ width: chartWidth }} className="min-w-full">
          {/* Month headers */}
          <div className="flex border-b border-stone-200 mb-2">
            {months.map((m, i) => (
              <div
                key={i}
                className="text-center text-[10px] text-stone-400 py-1 border-r border-stone-100"
                style={{ width: `${100 / months.length}%` }}
              >
                <span className="capitalize">{m.label}</span>
                {(i === 0 || m.month === 0) && (
                  <span className="ml-1 text-stone-300">{m.year}</span>
                )}
              </div>
            ))}
          </div>

          {/* Today line */}
          <div className="relative">
            <div
              className="absolute top-0 bottom-0 w-px bg-red-400 z-10 pointer-events-none"
              style={{ left: `${todayOffset}%` }}
            >
              <span className="absolute -top-4 left-1 text-[9px] text-red-400 whitespace-nowrap">Сегодня</span>
            </div>

            {/* Goal bars */}
            <div className="space-y-2 pt-1">
              {goals.map(goal => {
                const start = goal.start_date || today
                const end = goal.deadline || today
                const left = dayOffset(new Date(start), rangeStartDate, totalDays)
                const right = dayOffset(new Date(end), rangeStartDate, totalDays)
                const width = Math.max(right - left, 2)

                return (
                  <div key={goal.id} className="relative h-9 flex items-center">
                    {/* Bar */}
                    <div
                      className={cn('absolute h-6 rounded-md overflow-hidden', STATUS_BAR_COLORS[goal.status])}
                      style={{ left: `${left}%`, width: `${width}%` }}
                    >
                      {/* Progress fill */}
                      <div
                        className={cn('h-full rounded-md transition-all', STATUS_FILL_COLORS[goal.status])}
                        style={{ width: `${goal.progress}%` }}
                      />
                    </div>
                    {/* Label */}
                    <span
                      className="absolute text-[10px] font-medium text-stone-700 truncate pointer-events-none px-1"
                      style={{
                        left: `${right + 1}%`,
                        maxWidth: `${100 - right - 1}%`,
                      }}
                    >
                      {goal.title}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
