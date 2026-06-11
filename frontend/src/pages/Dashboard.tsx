import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut, Upload, AlertCircle, Inbox } from 'lucide-react'
import { jobsApi, resumeApi } from '../lib/api'
import { clearAuth, getUser } from '../lib/auth'
import type { MatchResult } from '../lib/types'
import FilterPanel, { type Filters } from '../components/FilterPanel'
import JobCard from '../components/JobCard'
import MatchOverlay from '../components/MatchOverlay'

const DEFAULT_FILTERS: Filters = {
  keywords: '',
  country: 'us',
  city: '',
  minScore: 0,
  jobType: '',
}

export default function Dashboard() {
  const navigate = useNavigate()
  const user = getUser()

  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const [results, setResults] = useState<MatchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState<MatchResult | null>(null)
  const [hasResume, setHasResume] = useState<boolean | null>(null)
  const [totalFetched, setTotalFetched] = useState(0)

  useEffect(() => {
    checkResume()
  }, [])

  async function checkResume() {
    try {
      await resumeApi.getMe()
      setHasResume(true)
      fetchJobs(DEFAULT_FILTERS)
    } catch {
      setHasResume(false)
    }
  }

  async function fetchJobs(f: Filters) {
    setLoading(true)
    setError('')
    try {
      const res = await jobsApi.search({
        keywords: f.keywords || undefined,
        country: f.country || 'us',
        city: f.city || undefined,
        job_type: f.jobType || undefined,
        min_score: f.minScore || undefined,
        limit: 30,
      })
      setResults(res.data)
      setTotalFetched(res.data.length)
    } catch (err: any) {
      const msg = err.response?.data?.detail
      setError(typeof msg === 'string' ? msg : 'Failed to fetch jobs. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  function handleLogout() {
    clearAuth()
    navigate('/auth')
  }

  const scoreBreakdown = {
    high: results.filter((r) => r.match_score >= 70).length,
    mid: results.filter((r) => r.match_score >= 40 && r.match_score < 70).length,
    low: results.filter((r) => r.match_score < 40).length,
  }

  // Derive a readable location label for the nav
  const locationLabel = (() => {
    const countryFlags: Record<string, string> = {
      us: '🇺🇸', gb: '🇬🇧', in: '🇮🇳', ca: '🇨🇦',
      au: '🇦🇺', de: '🇩🇪', sg: '🇸🇬', nl: '🇳🇱',
    }
    const flag = countryFlags[filters.country] ?? '🌍'
    return filters.city ? `${flag} ${filters.city}` : flag
  })()

  return (
    <div className="min-h-screen bg-surface-0">
      {/* Nav */}
      <nav className="border-b border-surface-border sticky top-0 bg-surface-0 z-30">
        <div className="max-w-7xl mx-auto px-5 h-13 flex items-center justify-between py-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/')}
              className="font-mono text-sm text-accent hover:text-amber-400 transition-colors"
            >
              SmartJobMatch
            </button>
            {totalFetched > 0 && (
              <span className="text-xs text-ink-500 font-mono">
                {totalFetched} results · {locationLabel}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-ink-500 hidden sm:block">{user?.email}</span>
            <button onClick={() => navigate('/upload')} className="btn-ghost text-xs py-1.5 px-2">
              <Upload size={12} /> Resume
            </button>
            <button onClick={handleLogout} className="btn-ghost text-xs py-1.5 px-2">
              <LogOut size={12} /> Sign out
            </button>
          </div>
        </div>
      </nav>

      {/* No resume state */}
      {hasResume === false && (
        <div className="max-w-7xl mx-auto px-5 py-16 text-center">
          <Upload size={32} className="text-ink-600 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-ink-200">Upload your resume first</h2>
          <p className="text-sm text-ink-500 mt-2 mb-6">
            SmartJobMatch needs your parsed resume to generate match scores.
          </p>
          <button onClick={() => navigate('/upload')} className="btn-primary">
            Upload resume
          </button>
        </div>
      )}

      {hasResume === true && (
        <div className="max-w-7xl mx-auto px-5 py-6">
          {/* Score summary bar */}
          {results.length > 0 && (
            <div className="flex items-center gap-4 mb-6 pb-5 border-b border-surface-border flex-wrap">
              <span className="text-xs text-ink-500 font-mono uppercase tracking-wider">
                Match distribution
              </span>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-signal-green" />
                <span className="text-xs font-mono text-ink-300">
                  <span className="text-signal-green">{scoreBreakdown.high}</span> high (≥70)
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-signal-amber" />
                <span className="text-xs font-mono text-ink-300">
                  <span className="text-signal-amber">{scoreBreakdown.mid}</span> mid (40–69)
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-signal-red" />
                <span className="text-xs font-mono text-ink-300">
                  <span className="text-signal-red">{scoreBreakdown.low}</span> low (&lt;40)
                </span>
              </div>
              {filters.jobType === 'internship' && (
                <span className="text-xs font-mono text-accent border border-accent/30 bg-accent/10 px-2 py-0.5 rounded">
                  Internships only
                </span>
              )}
            </div>
          )}

          <div className="flex gap-8 items-start">
            {/* Filter panel — sticky on lg */}
            <div className="hidden lg:block sticky top-[52px] self-start">
              <FilterPanel
                filters={filters}
                onChange={setFilters}
                onSearch={() => fetchJobs(filters)}
                loading={loading}
              />
            </div>

            {/* Results */}
            <div className="flex-1 min-w-0">
              {/* Mobile filter */}
              <div className="lg:hidden mb-4">
                <FilterPanel
                  filters={filters}
                  onChange={setFilters}
                  onSearch={() => fetchJobs(filters)}
                  loading={loading}
                />
              </div>

              {error && (
                <div className="flex items-start gap-2 bg-signal-red-dim/20 border border-signal-red/30 rounded px-4 py-3 mb-4 text-sm text-signal-red">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {loading && (
                <div className="space-y-px">
                  {[...Array(8)].map((_, i) => (
                    <div key={i} className="border-b border-surface-border py-4 px-5 animate-pulse">
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-surface-3 rounded w-2/3" />
                          <div className="h-3 bg-surface-2 rounded w-1/2" />
                          <div className="flex gap-1.5">
                            {[...Array(3)].map((_, j) => (
                              <div key={j} className="h-4 bg-surface-3 rounded w-12" />
                            ))}
                          </div>
                        </div>
                        <div className="h-6 w-10 bg-surface-3 rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {!loading && results.length === 0 && !error && (
                <div className="text-center py-20">
                  <Inbox size={32} className="text-ink-600 mx-auto mb-3" />
                  <p className="text-sm text-ink-400">
                    No results yet. Select a location and hit "Search jobs".
                  </p>
                </div>
              )}

              {!loading && results.length > 0 && (
                <div className="card overflow-hidden animate-fade-in">
                  {results.map((r) => (
                    <JobCard
                      key={r.job.id}
                      result={r}
                      onClick={() => setSelected(r)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {selected && (
        <MatchOverlay result={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  )
}
