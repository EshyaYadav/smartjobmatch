import { useNavigate } from 'react-router-dom'
import { ArrowRight, Upload, Zap, Target, ChevronRight } from 'lucide-react'
import { isAuthenticated } from '../lib/auth'

const STATS = [
  { value: '< 60s', label: 'From upload to ranked results' },
  { value: '94%', label: 'Skill extraction accuracy on PDFs' },
  { value: '0', label: 'Fake metrics on this dashboard' },
]

const HOW = [
  {
    step: '01',
    title: 'Upload your resume',
    body: 'PDF or DOCX. Claude extracts skills, titles, experience level, and location preference in structured JSON — not regex heuristics.',
  },
  {
    step: '02',
    title: 'Jobs are fetched and pre-filtered',
    body: 'Adzuna returns current postings. Keyword overlap runs first to discard obvious mismatches before the expensive AI scoring pass.',
  },
  {
    step: '03',
    title: 'Match scores with evidence',
    body: 'Each result shows a 0–100 score, exact matching skills, missing skills, and a two-sentence gap analysis. No black-box rankings.',
  },
]

export default function Landing() {
  const navigate = useNavigate()
  const authed = isAuthenticated()

  return (
    <div className="min-h-screen bg-surface-0 text-ink-100">
      {/* Nav */}
      <nav className="border-b border-surface-border">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <span className="font-mono text-sm font-medium text-accent tracking-tight">
            SmartJobMatch
          </span>
          <div className="flex items-center gap-2">
            {authed ? (
              <button onClick={() => navigate('/dashboard')} className="btn-primary text-xs py-1.5 px-3">
                Dashboard <ArrowRight size={13} />
              </button>
            ) : (
              <>
                <button onClick={() => navigate('/auth')} className="btn-ghost text-xs py-1.5 px-3">
                  Sign in
                </button>
                <button onClick={() => navigate('/auth?mode=signup')} className="btn-primary text-xs py-1.5 px-3">
                  Get started <ArrowRight size={13} />
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero — asymmetric layout */}
      <section className="max-w-6xl mx-auto px-6 pt-24 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left: 7 cols */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-2xs font-mono text-accent/80 border border-accent/20 bg-accent/5 px-2.5 py-1 rounded mb-8 tracking-wider uppercase">
              Resume → ranked jobs in under a minute
            </div>
            <h1 className="text-4xl lg:text-5xl font-semibold leading-tight tracking-tight text-ink-50 text-balance">
              Stop applying blindly.
              <br />
              <span className="text-accent">Know your fit score</span>
              <br />
              before you apply.
            </h1>
            <p className="mt-6 text-ink-300 text-lg leading-relaxed max-w-lg">
              Upload once. Claude parses your resume into structured data.
              Every job from Adzuna gets a 0–100 match score with skill-level
              evidence — not a vague percentage.
            </p>
            <div className="mt-10 flex items-center gap-3 flex-wrap">
              <button
                onClick={() => navigate(authed ? '/upload' : '/auth?mode=signup')}
                className="btn-primary"
              >
                <Upload size={15} />
                Upload your resume
              </button>
              {authed && (
                <button onClick={() => navigate('/dashboard')} className="btn-outline">
                  View dashboard <ChevronRight size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Right: 5 cols — stats column */}
          <div className="lg:col-span-5 lg:pt-8">
            <div className="space-y-px">
              {STATS.map((s) => (
                <div
                  key={s.label}
                  className="flex items-baseline gap-4 py-4 px-5 border border-surface-border bg-surface-1 first:rounded-t-lg last:rounded-b-lg"
                >
                  <span className="font-mono text-2xl font-semibold text-accent tabular-nums min-w-[4rem]">
                    {s.value}
                  </span>
                  <span className="text-sm text-ink-300">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Divider */}
      <div className="border-t border-surface-border" />

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="flex items-center gap-3 mb-12">
          <Zap size={16} className="text-accent" />
          <span className="text-xs font-mono text-ink-300 uppercase tracking-widest">How it works</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {HOW.map((h) => (
            <div key={h.step} className="group">
              <div className="font-mono text-3xl font-bold text-ink-600 mb-4 group-hover:text-accent/40 transition-colors">
                {h.step}
              </div>
              <h3 className="text-base font-semibold text-ink-100 mb-2">{h.title}</h3>
              <p className="text-sm text-ink-400 leading-relaxed">{h.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-surface-border">
        <div className="max-w-6xl mx-auto px-6 py-20 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div>
            <h2 className="text-2xl font-semibold text-ink-50 flex items-center gap-2">
              <Target size={20} className="text-accent" />
              Stop shotgun-applying.
            </h2>
            <p className="text-ink-400 text-sm mt-2">
              Target the roles where your skills actually align. The ones with score &ge; 70.
            </p>
          </div>
          <button
            onClick={() => navigate(authed ? '/upload' : '/auth?mode=signup')}
            className="btn-primary whitespace-nowrap"
          >
            Start matching <ArrowRight size={15} />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-surface-border">
        <div className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
          <span className="font-mono text-2xs text-ink-500">SmartJobMatch</span>
          <span className="text-2xs text-ink-600">Powered by Adzuna + Claude</span>
        </div>
      </footer>
    </div>
  )
}
