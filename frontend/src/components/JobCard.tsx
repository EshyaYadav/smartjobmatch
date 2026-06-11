import { MapPin, Building2, Clock, ChevronRight } from 'lucide-react'
import type { MatchResult } from '../lib/types'
import ScoreBadge from './ScoreBadge'

interface Props {
  result: MatchResult
  onClick: () => void
}

function timeAgo(dateStr: string | null): string {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const diff = Date.now() - d.getTime()
  const days = Math.floor(diff / 86400000)
  if (days === 0) return 'Today'
  if (days === 1) return '1d ago'
  if (days < 30) return `${days}d ago`
  return `${Math.floor(days / 30)}mo ago`
}

export default function JobCard({ result, onClick }: Props) {
  const { job, match_score, matching_skills, missing_skills } = result

  return (
    <button
      onClick={onClick}
      className="w-full text-left group border-b border-surface-border last:border-0 py-4 px-5 hover:bg-surface-2 transition-colors focus-visible:bg-surface-2 focus-visible:outline-none"
    >
      <div className="flex items-start justify-between gap-3">
        {/* Left */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-medium text-ink-100 group-hover:text-ink-50 transition-colors truncate">
              {job.title}
            </h3>
            {job.job_type && (
              <span className="text-2xs font-mono text-ink-500 border border-surface-border px-1.5 py-0.5 rounded shrink-0">
                {job.job_type}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 mt-1 flex-wrap">
            <span className="text-xs text-ink-400 flex items-center gap-1">
              <Building2 size={11} /> {job.company}
            </span>
            <span className="text-xs text-ink-400 flex items-center gap-1">
              <MapPin size={11} /> {job.location}
            </span>
            {job.posted_at && (
              <span className="text-xs text-ink-600 flex items-center gap-1">
                <Clock size={11} /> {timeAgo(job.posted_at)}
              </span>
            )}
            {job.salary_min && (
              <span className="text-xs text-ink-400 font-mono">
                ${Math.round(job.salary_min / 1000)}k
                {job.salary_max ? `–${Math.round(job.salary_max / 1000)}k` : '+'}
              </span>
            )}
          </div>

          {/* Skills inline */}
          <div className="flex items-center gap-1.5 mt-2 flex-wrap">
            {matching_skills.slice(0, 4).map((s) => (
              <span key={s} className="text-2xs font-mono text-signal-green bg-signal-green-dim/30 border border-signal-green/20 px-1.5 py-0.5 rounded">
                {s}
              </span>
            ))}
            {missing_skills.length > 0 && (
              <span className="text-2xs text-ink-600 font-mono">
                +{missing_skills.length} missing
              </span>
            )}
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2 shrink-0 pt-0.5">
          <ScoreBadge score={match_score} size="md" />
          <ChevronRight size={14} className="text-ink-600 group-hover:text-ink-400 transition-colors" />
        </div>
      </div>
    </button>
  )
}
