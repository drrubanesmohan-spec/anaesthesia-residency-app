import { useEffect, useState, useCallback, useRef } from 'react'
import { Upload, Trash2, FileText, ExternalLink, FolderOpen, Plus, X } from 'lucide-react'
import { AppShell } from '../../components/layout/AppShell'
import { Spinner } from '../../components/ui/Spinner'
import { pb } from '../../lib/pbClient'
import { useAuth } from '../../context/AuthContext'
import { cn } from '../../lib/utils'

interface Doc {
  id: string
  name: string
  folder: string
  file: string
  created: string
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function AspirantDocumentsPage({ aspirantId }: { aspirantId?: string }) {
  const { appUser } = useAuth()
  const targetId = aspirantId || appUser?.id || ''
  const canUpload = appUser?.role === 'admin' || appUser?.role === 'supervisor' || appUser?.id === targetId
  const canDelete = appUser?.role === 'admin' || appUser?.id === targetId

  const fileRef = useRef<HTMLInputElement>(null)

  const [docs, setDocs] = useState<Doc[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [showUpload, setShowUpload] = useState(false)
  const [uploadName, setUploadName] = useState('')
  const [uploadFolder, setUploadFolder] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await pb.collection('aspirant_documents').getFullList({
        filter: `aspirant = '${targetId}'`,
        sort: 'folder,name',
      })
      setDocs(data.map(r => ({
        id: r.id,
        name: r.name as string,
        folder: (r.folder as string) || '',
        file: r.file as string,
        created: r.created as string,
      })))
    } catch { /* ignore */ }
    setLoading(false)
  }, [targetId])

  useEffect(() => { load() }, [load])

  async function handleUpload() {
    if (!selectedFile) { setError('Выберите файл'); return }
    const name = uploadName.trim() || selectedFile.name
    setUploading(true)
    setError('')
    try {
      const fd = new FormData()
      fd.append('aspirant', targetId)
      fd.append('name', name)
      fd.append('folder', uploadFolder.trim())
      fd.append('file', selectedFile)
      fd.append('uploaded_by', appUser?.id || '')
      await pb.collection('aspirant_documents').create(fd)
      setShowUpload(false)
      setUploadName('')
      setUploadFolder('')
      setSelectedFile(null)
      load()
    } catch (e) {
      setError((e as Error).message)
    }
    setUploading(false)
  }

  async function handleDelete(id: string) {
    await pb.collection('aspirant_documents').delete(id)
    setDocs(prev => prev.filter(d => d.id !== id))
  }

  const folders = [...new Set(docs.map(d => d.folder || 'Общее'))].sort()
  const byFolder = docs.reduce<Record<string, Doc[]>>((acc, d) => {
    const f = d.folder || 'Общее'
    if (!acc[f]) acc[f] = []
    acc[f].push(d)
    return acc
  }, {})

  if (loading) return (
    <AppShell title="Документы">
      <div className="flex justify-center pt-16"><Spinner /></div>
    </AppShell>
  )

  return (
    <AppShell title="Документы">
      <div className="space-y-4">
        {canUpload && (
          <button
            onClick={() => setShowUpload(true)}
            className="flex items-center gap-2 w-full justify-center rounded-xl border border-dashed border-stone-300 py-3 text-sm text-stone-400 hover:text-stone-600 hover:border-stone-400 transition-colors"
          >
            <Upload size={14} /> Загрузить документ
          </button>
        )}

        {docs.length === 0 ? (
          <p className="text-center text-sm text-stone-400 py-8 italic">Нет документов</p>
        ) : (
          folders.map(folderName => (
            <div key={folderName} className="rounded-2xl border border-stone-200 overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-2.5 bg-stone-50">
                <FolderOpen size={13} className="text-stone-400" />
                <span className="text-xs font-semibold text-stone-500">{folderName}</span>
                <span className="text-[10px] text-stone-300 ml-auto">{byFolder[folderName]?.length}</span>
              </div>
              <div className="divide-y divide-stone-100">
                {(byFolder[folderName] || []).map(doc => (
                  <div key={doc.id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-stone-50 transition-colors">
                    <FileText size={14} className="text-stone-300 shrink-0" />
                    <a
                      href={`${pb.baseURL}/api/files/aspirant_documents/${doc.id}/${doc.file}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-w-0"
                    >
                      <p className="text-sm text-stone-800 truncate hover:text-brand-accent transition-colors">{doc.name}</p>
                      <p className="text-[10px] text-stone-400">
                        {new Date(doc.created).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </a>
                    <a
                      href={`${pb.baseURL}/api/files/aspirant_documents/${doc.id}/${doc.file}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-stone-300 hover:text-stone-500 shrink-0"
                    >
                      <ExternalLink size={13} />
                    </a>
                    {canDelete && (
                      <button
                        onClick={() => handleDelete(doc.id)}
                        className="text-stone-300 hover:text-red-400 shrink-0"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Upload modal */}
      {showUpload && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-t-3xl bg-white p-5 pb-10 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-stone-900">Загрузить документ</span>
              <button onClick={() => setShowUpload(false)} className="text-stone-400 hover:text-stone-700"><X size={18} /></button>
            </div>

            <input
              placeholder="Название (необязательно — возьмётся из файла)"
              value={uploadName}
              onChange={e => setUploadName(e.target.value)}
              className="w-full rounded-xl bg-stone-100 px-4 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 outline-none focus:ring-1 focus:ring-brand-accent"
            />

            <input
              placeholder="Папка (необязательно)"
              value={uploadFolder}
              onChange={e => setUploadFolder(e.target.value)}
              className="w-full rounded-xl bg-stone-100 px-4 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 outline-none focus:ring-1 focus:ring-brand-accent"
            />

            <div
              onClick={() => fileRef.current?.click()}
              className={cn(
                'flex flex-col items-center gap-2 rounded-xl border-2 border-dashed py-6 cursor-pointer transition-colors',
                selectedFile ? 'border-emerald-300 bg-emerald-50/50' : 'border-stone-200 hover:border-stone-400'
              )}
            >
              <Upload size={20} className={selectedFile ? 'text-emerald-500' : 'text-stone-300'} />
              <p className="text-xs text-stone-500">
                {selectedFile ? selectedFile.name : 'Нажмите, чтобы выбрать файл'}
              </p>
              {selectedFile && (
                <p className="text-[10px] text-stone-400">{formatSize(selectedFile.size)}</p>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              className="hidden"
              onChange={e => setSelectedFile(e.target.files?.[0] || null)}
            />

            {error && <p className="text-sm text-red-500 px-1">{error}</p>}

            <button
              onClick={handleUpload}
              disabled={uploading || !selectedFile}
              className="w-full rounded-xl bg-brand-accent py-3 text-sm font-semibold text-white disabled:opacity-40"
            >
              {uploading ? 'Загрузка…' : 'Загрузить'}
            </button>
          </div>
        </div>
      )}
    </AppShell>
  )
}
