import { AlertCircle, AlertTriangle, Lightbulb } from 'lucide-react'
import { cn } from '../../lib/utils'
import {
  COMPLICATION_OPTIONS,
  LEARNING_OPTIONS,
  type ReflectionValue,
  complicationLabel,
  hasComplication,
  learningLabel,
  toggleComplication,
  toggleKey,
} from '../../lib/logbookOptions'

const PHI_WARNING = 'Не указывайте данные пациента — имена, ДР, номера карт'

function Chip({ active, tone, onClick, children }: {
  active: boolean
  tone: 'amber' | 'accent'
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
        active
          ? tone === 'amber' ? 'bg-amber-500 text-white' : 'bg-brand-accent text-white'
          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
      )}
    >
      {children}
    </button>
  )
}

/** Editable complications + learning points block (resident forms). */
export function ReflectionFields({ value, onChange, compact = false }: {
  value: ReflectionValue
  onChange: (v: ReflectionValue) => void
  compact?: boolean
}) {
  const set = (patch: Partial<ReflectionValue>) => onChange({ ...value, ...patch })

  return (
    <div className={cn('space-y-4', compact && 'space-y-3')}>
      {/* Complications */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 px-1">
          <AlertTriangle size={12} className="text-amber-500" />
          <p className="text-xs text-stone-500">Осложнения (необязательно)</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {COMPLICATION_OPTIONS.map(o => (
            <Chip
              key={o.key}
              tone={o.key === 'none' ? 'accent' : 'amber'}
              active={value.complications.includes(o.key)}
              onClick={() => set({ complications: toggleComplication(value.complications, o.key) })}
            >
              {o.label}
            </Chip>
          ))}
        </div>
        {value.complications.includes('other') && (
          <input
            value={value.complication_other}
            onChange={e => set({ complication_other: e.target.value })}
            maxLength={200}
            placeholder="Какое осложнение?"
            className="w-full rounded-xl bg-stone-100 px-4 py-2.5 text-sm text-stone-900 outline-none focus:ring-1 focus:ring-brand-accent"
          />
        )}
      </div>

      {/* Learning points */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 px-1">
          <Lightbulb size={12} className="text-brand-accent" />
          <p className="text-xs text-stone-500">Выводы / чему научился (необязательно)</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {LEARNING_OPTIONS.map(o => (
            <Chip
              key={o.key}
              tone="accent"
              active={value.learning_tags.includes(o.key)}
              onClick={() => set({ learning_tags: toggleKey(value.learning_tags, o.key) })}
            >
              {o.label}
            </Chip>
          ))}
        </div>
        <div className="flex items-center gap-1.5 px-1">
          <AlertCircle size={12} className="text-amber-500 shrink-0" />
          <p className="text-xs text-amber-600">{PHI_WARNING}</p>
        </div>
        <textarea
          value={value.learning_points}
          onChange={e => set({ learning_points: e.target.value })}
          maxLength={1000}
          rows={compact ? 2 : 3}
          placeholder="Что получилось, что сделать иначе в следующий раз"
          className="w-full rounded-xl bg-stone-100 px-4 py-2.5 text-sm text-stone-900 outline-none focus:ring-1 focus:ring-brand-accent resize-none"
        />
      </div>
    </div>
  )
}

/** Read-only summary (supervisor review, resident edit page). Renders nothing when empty. */
export function ReflectionSummary({ value, supervisorFeedback }: {
  value: ReflectionValue
  supervisorFeedback?: string
}) {
  const showComp = value.complications.length > 0
  const showLearn = value.learning_tags.length > 0 || !!value.learning_points
  if (!showComp && !showLearn && !supervisorFeedback) return null

  return (
    <div className="space-y-2">
      {showComp && (
        <div className={cn(
          'rounded-xl px-4 py-2.5',
          hasComplication(value.complications) ? 'border border-amber-200 bg-amber-50' : 'bg-stone-50'
        )}>
          <p className="text-[11px] font-semibold text-stone-500 mb-1">Осложнения</p>
          <p className="text-xs text-stone-800">
            {value.complications.map(k =>
              k === 'other' && value.complication_other ? `Другое: ${value.complication_other}` : complicationLabel(k)
            ).join(' · ')}
          </p>
        </div>
      )}
      {showLearn && (
        <div className="rounded-xl bg-stone-50 px-4 py-2.5">
          <p className="text-[11px] font-semibold text-stone-500 mb-1">Выводы ординатора</p>
          {value.learning_tags.length > 0 && (
            <p className="text-xs text-stone-800">{value.learning_tags.map(learningLabel).join(' · ')}</p>
          )}
          {value.learning_points && (
            <p className="text-xs text-stone-600 italic mt-1 whitespace-pre-line">{value.learning_points}</p>
          )}
        </div>
      )}
      {supervisorFeedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5">
          <p className="text-[11px] font-semibold text-emerald-700 mb-1">Обратная связь руководителя</p>
          <p className="text-xs text-emerald-900 whitespace-pre-line">{supervisorFeedback}</p>
        </div>
      )}
    </div>
  )
}
