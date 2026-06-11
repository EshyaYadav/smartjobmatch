import { useState, useRef, DragEvent, ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload as UploadIcon, FileText, CheckCircle, AlertCircle, ArrowRight, X, LogOut } from 'lucide-react'
import { resumeApi } from '../lib/api'
import { clearAuth, getUser } from '../lib/auth'
import type { ParsedResume } from '../lib/types'

type Stage = 'idle' | 'dropping' | 'reading' | 'uploading' | 'parsing' | 'done' | 'error'

const STAGE_LABELS: Record<Stage, string> = {
  idle: 'Drop your resume here',
  dropping: 'Release to upload',
  reading: 'Reading file…',
  uploading: 'Uploading…',
  parsing: 'Claude is parsing your resume…',
  done: 'Parsing complete',
  error: 'Upload failed',
}

export default function Upload() {
  const navigate = useNavigate()
  const user = getUser()
  const fileRef = useRef<HTMLInputElement>(null)
  const [stage, setStage] = useState<Stage>('idle')
  const [file, setFile] = useState<File | null>(null)
  const [parsed, setParsed] = useState<ParsedResume | null>(null)
  const [error, setError] = useState('')

  function handleLogout() {
    clearAuth()
    navigate('/auth')
  }

  function handleDragOver(e: DragEvent) {
    e.preventDefault()
    setStage('dropping')
  }

  function handleDragLeave() {
    setStage('idle')
  }

  async function handleDrop(e: DragEvent) {
    e.preventDefault()
    const dropped = e.dataTransfer.files[0]
    if (dropped) await processFile(dropped)
  }

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0]
    if (selected) await processFile(selected)
  }

  async function processFile(f: File) {
    const ALLOWED = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']
    const ext = f.name.split('.').pop()?.toLowerCase()
    if (!ALLOWED.includes(f.type) && !['pdf', 'docx', 'doc', 'txt'].includes(ext || '')) {
      setError('Only PDF, DOCX, or TXT files are supported.')
      setStage('error')
      return
    }

    setFile(f)
    setError('')
    setStage('reading')
    await new Promise(r => setTimeout(r, 300))
    setStage('uploading')

    try {
      setStage('parsing')
      const res = await resumeApi.upload(f)
      setParsed(res.data.parsed_data)
      setStage('done')
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Upload failed. Check file format and try again.'
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg))
      setStage('error')
    }
  }

  function reset() {
    setStage('idle')
    setFile(null)
    setParsed(null)
    setError('')
    if (fileRef.current) fileRef.current.value = ''
  }

  const isActive = stage === 'dropping'
  const isProcessing = ['reading', 'uploading', 'parsing'].includes(stage)

  return (
    <div className="min-h-screen bg-surface-0">
      {/* Nav */}
      <nav className="border-b border-surface-border">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <button onClick={() => navigate('/')} className="font-mono text-sm text-accent tracking-tight hover:text-amber-400 transition-colors">
            SmartJobMatch
          </button>
          <div className="flex items-center gap-3">
            <span className="text-xs text-ink-400">{user?.email}</span>
            <button onClick={handleLogout} className="btn-ghost text-xs py-1 px-2">
              <LogOut size={13} /> Sign out
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-16">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-semibold text-ink-50">Upload your resume</h1>
          <p className="text-sm text-ink-400 mt-2">
            PDF, DOCX, or TXT — max 10MB. Claude extracts skills, experience, and titles
            into structured data used for every job match.
          </p>
        </div>

        {/* Progress steps */}
        <div className="mt-8 flex items-center gap-0 max-w-2xl">
          {(['idle', 'uploading', 'parsing', 'done'] as const).map((s, i) => {
            const labels = ['Select file', 'Upload', 'AI parsing', 'Done']
            const isDone = ['done'].includes(stage) && i <= 3
            const isCurrent = stage === s || (stage === 'reading' && s === 'uploading') || (stage === 'dropping' && i === 0)
            return (
              <div key={s} className="flex items-center flex-1 last:flex-none">
                <div className={`flex items-center gap-1.5 text-2xs font-mono transition-colors ${isCurrent ? 'text-accent' : isDone && i < 3 ? 'text-signal-green' : 'text-ink-600'}`}>
                  <span className={`w-5 h-5 rounded-full border flex items-center justify-center text-2xs ${isCurrent ? 'border-accent text-accent' : isDone && i < 3 ? 'border-signal-green text-signal-green' : 'border-ink-700 text-ink-700'}`}>
                    {i + 1}
                  </span>
                  <span className="hidden sm:block">{labels[i]}</span>
                </div>
                {i < 3 && <div className={`flex-1 h-px mx-2 ${isDone && i < 2 ? 'bg-signal-green/30' : 'bg-surface-border'}`} />}
              </div>
            )
          })}
        </div>

        {/* Drop zone */}
        {stage !== 'done' && (
          <div
            className={`mt-8 max-w-2xl border-2 border-dashed rounded-lg px-8 py-14 text-center cursor-pointer transition-all duration-200 ${
              isActive
                ? 'border-accent bg-accent/5 scale-[1.01]'
                : stage === 'error'
                ? 'border-signal-red/40 bg-signal-red-dim/10'
                : isProcessing
                ? 'border-surface-border bg-surface-1 cursor-wait'
                : 'border-surface-border bg-surface-1 hover:border-ink-500 hover:bg-surface-2'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => !isProcessing && fileRef.current?.click()}
          >
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.docx,.doc,.txt"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="flex flex-col items-center gap-3">
              {isProcessing ? (
                <>
                  <div className="w-10 h-10 rounded-full border border-accent/30 border-t-accent animate-spin" />
                  <p className="text-sm font-medium text-ink-200">{STAGE_LABELS[stage]}</p>
                  {file && <p className="text-xs text-ink-500 font-mono">{file.name}</p>}
                </>
              ) : stage === 'error' ? (
                <>
                  <AlertCircle size={32} className="text-signal-red" />
                  <p className="text-sm font-medium text-signal-red">{error}</p>
                  <button onClick={(e) => { e.stopPropagation(); reset() }} className="btn-ghost text-xs mt-2">
                    <X size={12} /> Try again
                  </button>
                </>
              ) : (
                <>
                  <UploadIcon size={32} className={isActive ? 'text-accent' : 'text-ink-500'} />
                  <div>
                    <p className="text-sm font-medium text-ink-200">{STAGE_LABELS[stage]}</p>
                    <p className="text-xs text-ink-500 mt-1">or click to browse · PDF, DOCX, TXT · max 10MB</p>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Done state — parsed preview */}
        {stage === 'done' && parsed && (
          <div className="mt-8 max-w-2xl animate-slide-up">
            <div className="flex items-center gap-2 mb-6">
              <CheckCircle size={18} className="text-signal-green" />
              <span className="text-sm font-medium text-signal-green">Resume parsed successfully</span>
              {file && (
                <span className="text-xs text-ink-500 font-mono ml-2">
                  <FileText size={11} className="inline mr-1" />{file.name}
                </span>
              )}
            </div>

            <div className="space-y-4">
              {/* Summary */}
              {parsed.summary && (
                <div className="card p-4">
                  <p className="text-2xs text-ink-500 uppercase tracking-wider font-mono mb-1">Profile summary</p>
                  <p className="text-sm text-ink-200">{parsed.summary}</p>
                </div>
              )}

              {/* Skills */}
              {parsed.skills.length > 0 && (
                <div className="card p-4">
                  <p className="text-2xs text-ink-500 uppercase tracking-wider font-mono mb-3">
                    Skills extracted ({parsed.skills.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {parsed.skills.map((s) => (
                      <span key={s} className="text-2xs font-mono bg-surface-3 border border-surface-border text-ink-300 px-2 py-0.5 rounded">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Meta row */}
              <div className="grid grid-cols-3 gap-3">
                {parsed.years_of_experience != null && (
                  <div className="card p-3 text-center">
                    <p className="font-mono text-xl font-semibold text-accent">{parsed.years_of_experience}</p>
                    <p className="text-2xs text-ink-500 mt-0.5">Years exp</p>
                  </div>
                )}
                {parsed.job_titles.length > 0 && (
                  <div className="card p-3 col-span-2">
                    <p className="text-2xs text-ink-500 uppercase tracking-wider font-mono mb-1">Recent titles</p>
                    <p className="text-xs text-ink-200">{parsed.job_titles.slice(0, 3).join(' · ')}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-8 flex gap-3">
              <button onClick={() => navigate('/dashboard')} className="btn-primary">
                Find matching jobs <ArrowRight size={15} />
              </button>
              <button onClick={reset} className="btn-ghost text-xs">
                Upload different file
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
