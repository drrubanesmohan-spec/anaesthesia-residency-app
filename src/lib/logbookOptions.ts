// Pick-list options for logbook complications and learning points.
// Keys are stored in PocketBase (logbook_entries.complications / learning_tags);
// they must match the select values in pb_migrations/*_updated_logbook_entries_reflection.js.
// Labels can be changed freely; keys must not be renamed once in use.

export const COMPLICATION_OPTIONS: { key: string; label: string }[] = [
  { key: 'none', label: 'Нет осложнений' },
  { key: 'multiple_attempts', label: 'Несколько попыток (>2)' },
  { key: 'failed', label: 'Неудача / смена техники' },
  { key: 'bleeding_haematoma', label: 'Кровотечение / гематома' },
  { key: 'arterial_puncture', label: 'Пункция артерии' },
  { key: 'pneumothorax', label: 'Пневмоторакс' },
  { key: 'desaturation', label: 'Десатурация' },
  { key: 'hypotension', label: 'Гипотензия' },
  { key: 'bradycardia', label: 'Брадикардия' },
  { key: 'aspiration', label: 'Аспирация' },
  { key: 'airway_trauma', label: 'Травма зубов / мягких тканей' },
  { key: 'oesophageal_intubation', label: 'Интубация пищевода' },
  { key: 'dural_puncture', label: 'Непреднамеренная пункция ТМО' },
  { key: 'high_block', label: 'Высокий / тотальный блок' },
  { key: 'paraesthesia', label: 'Парестезия / неврол. жалоба' },
  { key: 'last', label: 'Системная токсичность МА (LAST)' },
  { key: 'allergy', label: 'Аллергическая реакция' },
  { key: 'other', label: 'Другое' },
]

export const LEARNING_OPTIONS: { key: string; label: string }[] = [
  { key: 'technique', label: 'Техника выполнения' },
  { key: 'anatomy', label: 'Анатомия / УЗИ-визуализация' },
  { key: 'equipment', label: 'Оборудование' },
  { key: 'indications', label: 'Показания / отбор пациента' },
  { key: 'decision_making', label: 'Принятие решений' },
  { key: 'communication', label: 'Коммуникация / команда' },
  { key: 'complication_mgmt', label: 'Ведение осложнения' },
  { key: 'safety', label: 'Безопасность / чек-листы' },
]

const COMPLICATION_LABEL: Record<string, string> = Object.fromEntries(COMPLICATION_OPTIONS.map(o => [o.key, o.label]))
const LEARNING_LABEL: Record<string, string> = Object.fromEntries(LEARNING_OPTIONS.map(o => [o.key, o.label]))

export function complicationLabel(key: string): string { return COMPLICATION_LABEL[key] || key }
export function learningLabel(key: string): string { return LEARNING_LABEL[key] || key }

/** True when at least one real complication (not "none") is recorded. */
export function hasComplication(keys: string[] | undefined | null): boolean {
  return !!keys && keys.some(k => k !== 'none')
}

/** Toggle a complication key; "none" is mutually exclusive with everything else. */
export function toggleComplication(current: string[], key: string): string[] {
  if (current.includes(key)) return current.filter(k => k !== key)
  if (key === 'none') return ['none']
  return [...current.filter(k => k !== 'none'), key]
}

export function toggleKey(current: string[], key: string): string[] {
  return current.includes(key) ? current.filter(k => k !== key) : [...current, key]
}

export interface ReflectionValue {
  complications: string[]
  complication_other: string
  learning_tags: string[]
  learning_points: string
}

export const EMPTY_REFLECTION: ReflectionValue = {
  complications: [],
  complication_other: '',
  learning_tags: [],
  learning_points: '',
}

/** Shape to send to PocketBase; clears the "other" text when "other" is not ticked. */
export function reflectionPayload(v: ReflectionValue) {
  return {
    complications: v.complications,
    complication_other: v.complications.includes('other') ? v.complication_other.trim() : '',
    learning_tags: v.learning_tags,
    learning_points: v.learning_points.trim(),
  }
}

export function reflectionFromRecord(r: Record<string, unknown>): ReflectionValue {
  return {
    complications: (r.complications as string[]) || [],
    complication_other: (r.complication_other as string) || '',
    learning_tags: (r.learning_tags as string[]) || [],
    learning_points: (r.learning_points as string) || '',
  }
}
