import { X, ExternalLink, CheckCircle, XCircle, Minus } from 'lucide-react'
import type { MatchResult } from '../lib/types'
import { applicationsApi } from '../lib/api'
import { useState } from 'react'
import ScoreBadge from './ScoreBadge'

interface Props {
  result: MatchResult
  onClose: () => void
}

export default function MatchOverlay({ result, onClose }: Props) {
  const { job, match_score, matching_skills, missing_skills, reasoning } = result
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  async function handleSave(status: 'saved' | 'applied') {
    setSaving(true)
    try {
      await applicationsApi.save(job.id, status)
      setSaved(true)
    } catch { /* silent */ }
    finally { setSaving(false) }
  }

  const allReqSkills = [...new Set([...matching_skills, ...missing_skills])]

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink-900/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-surface-1 border border-surface-border rounded-t-2xl sm:rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto scrollbar-thin animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-surface-1 border-b border-surface-border px-6 py-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-semibold text-ink-50 text-base leading-tight truncate">{job.title}</h2>
            <p className="text-sm text-ink-400 mt-0.5">{job.company} · {job.location}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <ScoreBadge score={match_score} size="lg" />
            <button onClick={onClose} className="btn-ghost p-1.5" aria-label="Close">
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="px-6 py-5 space-y-6">
          {/* Reasoning */}
          {reasoning && (
            <div className="bg-surface-2 border border-surface-border rounded px-4 py-3">
              <p className="text-2xs text-ink-500 uppercase tracking-wider font-mono mb-1.5">AI assessment</p>
              <p className="text-sm text-ink-200 leading-relaxed">{reasoning}</p>
            </div>
          )}

          {/* Skills side-by-side */}
          <div className="grid grid-cols-2 gap-4">
            {/* Matching */}
            <div>
              <div className="flex items-center gap-1.5 mb-3">
                <CheckCircle size={13} className="text-signal-green" />
                <span className="text-2xs font-mono text-signal-green uppercase tracking-wider">
                  Match ({matching_skills.length})
                </span>
              </div>
              <div className="space-y-1">
                {matching_skills.length > 0 ? matching_skills.map((s) => (
                  <div key={s} className="flex items-center gap-2 text-xs text-ink-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-signal-green shrink-0" />
                    <span className="font-mono">{s}</span>
                  </div>
                )) : (
                  <p className="text-xs text-ink-600 italic">None detected</p>
                )}
              </div>
            </div>

            {/* Missing */}
            <div>
              <div className="flex items-center gap-1.5 mb-3">
                <XCircle size={13} className="text-signal-red" />
                <span className="text-2xs font-mono text-signal-red uppercase tracking-wider">
                  Gap ({missing_skills.length})
                </span>
              </div>
              <div className="space-y-1">
                {missing_skills.length > 0 ? missing_skills.map((s) => (
                  <div key={s} className="flex items-center gap-2 text-xs text-ink-400">
                    <Minus size={10} className="text-signal-red shrink-0" />
                    <span className="font-mono">{s}</span>
                  </div>
                )) : (
                  <p className="text-xs text-signal-green text-sm font-medium">No gaps detected</p>
                )}
              </div>
            </div>
          </div>

          {/* Job meta */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {job.salary_min && (
              <div className="card p-3">
                <p className="text-2xs text-ink-500 font-mono mb-0.5">Salary</p>
                <p className="text-xs text-ink-200 font-mono">
                  ${Math.round(job.salary_min / 1000)}k
                  {job.salary_max ? `–$${Math.round(job.salary_max / 1000)}k` : '+'}
                </p>
              </div>
            )}
            {job.job_type && (
              <div className="card p-3">
                <p className="text-2xs text-ink-500 font-mono mb-0.5">Type</p>
                <p className="text-xs text-ink-200">{job.job_type}</p>
              </div>
            )}
            <div className="card p-3">
              <p className="text-2xs text-ink-500 font-mono mb-0.5">Source</p>
              <p className="text-xs text-ink-200 capitalize">{job.source}</p>
            </div>
          </div>

          {/* Description excerpt */}
          <div>
            <p className="text-2xs text-ink-500 uppercase tracking-wider font-mono mb-2">Job description</p>
            <p className="text-xs text-ink-400 leading-relaxed line-clamp-6">
              {job.description || 'No description available.'}
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2 border-t border-surface-border">
            <a
              href={job.apply_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              Apply <ExternalLink size={13} />
            </a>
            {!saved ? (
              <button
                onClick={() => handleSave('saved')}
                disabled={saving}
                className="btn-outline"
              >
                {saving ? 'Saving…' : 'Save job'}
              </button>
            ) : (
              <div className="flex items-center gap-1.5 text-xs text-signal-green">
                <CheckCircle size={13} /> Saved
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
