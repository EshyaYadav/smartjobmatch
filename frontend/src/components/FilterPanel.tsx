import { useState } from 'react'
import { Search, SlidersHorizontal, RotateCcw, MapPin, ChevronDown } from 'lucide-react'

export interface Filters {
  keywords: string
  country: string
  city: string
  minScore: number
  jobType: string
}

interface Props {
  filters: Filters
  onChange: (f: Filters) => void
  onSearch: () => void
  loading: boolean
}

interface CountryOption {
  code: string
  label: string
  flag: string
  cities: string[]
}

const COUNTRIES: CountryOption[] = [
  {
    code: 'us',
    label: 'USA',
    flag: '🇺🇸',
    cities: ['New York', 'San Francisco', 'Seattle', 'Austin', 'Chicago', 'Boston', 'Los Angeles'],
  },
  {
    code: 'gb',
    label: 'UK',
    flag: '🇬🇧',
    cities: ['London', 'Manchester', 'Birmingham', 'Edinburgh', 'Bristol', 'Leeds'],
  },
  {
    code: 'in',
    label: 'India',
    flag: '🇮🇳',
    cities: ['Bangalore', 'Mumbai', 'Delhi', 'Hyderabad', 'Pune', 'Chennai', 'Kolkata'],
  },
  {
    code: 'ca',
    label: 'Canada',
    flag: '🇨🇦',
    cities: ['Toronto', 'Vancouver', 'Montreal', 'Calgary', 'Ottawa'],
  },
  {
    code: 'au',
    label: 'Australia',
    flag: '🇦🇺',
    cities: ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide'],
  },
  {
    code: 'de',
    label: 'Germany',
    flag: '🇩🇪',
    cities: ['Berlin', 'Munich', 'Hamburg', 'Frankfurt', 'Cologne'],
  },
  {
    code: 'sg',
    label: 'Singapore',
    flag: '🇸🇬',
    cities: ['Singapore'],
  },
  {
    code: 'nl',
    label: 'Netherlands',
    flag: '🇳🇱',
    cities: ['Amsterdam', 'Rotterdam', 'The Hague', 'Utrecht'],
  },
]

const JOB_TYPES: { value: string; label: string }[] = [
  { value: '', label: 'Any type' },
  { value: 'full_time', label: 'Full-time' },
  { value: 'part_time', label: 'Part-time' },
  { value: 'contract', label: 'Contract' },
  { value: 'permanent', label: 'Permanent' },
  { value: 'internship', label: 'Internship' },
]

const SCORE_PRESETS = [0, 40, 60, 70, 85]

export default function FilterPanel({ filters, onChange, onSearch, loading }: Props) {
  const [showAllCities, setShowAllCities] = useState(false)

  function update(partial: Partial<Filters>) {
    onChange({ ...filters, ...partial })
  }

  function reset() {
    onChange({ keywords: '', country: 'us', city: '', minScore: 0, jobType: '' })
    setShowAllCities(false)
  }

  function selectCountry(code: string) {
    update({ country: code, city: '' })
    setShowAllCities(false)
  }

  const selectedCountry = COUNTRIES.find((c) => c.code === filters.country)
  const displayedCities = showAllCities
    ? selectedCountry?.cities ?? []
    : (selectedCountry?.cities ?? []).slice(0, 4)

  return (
    <aside className="w-full lg:w-64 shrink-0 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-mono text-ink-400 uppercase tracking-wider">
          <SlidersHorizontal size={12} /> Filters
        </div>
        <button
          onClick={reset}
          className="text-2xs text-ink-600 hover:text-ink-400 transition-colors flex items-center gap-1"
        >
          <RotateCcw size={10} /> Reset
        </button>
      </div>

      {/* Keywords */}
      <div className="space-y-1.5">
        <label className="text-2xs font-mono text-ink-500 uppercase tracking-wider">
          Keywords
        </label>
        <input
          type="text"
          placeholder="e.g. react developer, data analyst"
          value={filters.keywords}
          onChange={(e) => update({ keywords: e.target.value })}
          onKeyDown={(e) => e.key === 'Enter' && onSearch()}
          className="w-full"
        />
      </div>

      {/* Location — Country */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5">
          <MapPin size={11} className="text-ink-500" />
          <label className="text-2xs font-mono text-ink-500 uppercase tracking-wider">
            Country
          </label>
        </div>

        {/* Country grid */}
        <div className="grid grid-cols-4 gap-1">
          {COUNTRIES.map((c) => (
            <button
              key={c.code}
              onClick={() => selectCountry(c.code)}
              title={c.label}
              className={`flex flex-col items-center gap-0.5 py-1.5 rounded text-2xs transition-all ${
                filters.country === c.code
                  ? 'bg-accent/15 border border-accent/40 text-accent'
                  : 'bg-surface-2 border border-surface-border text-ink-400 hover:border-ink-500 hover:text-ink-200'
              }`}
            >
              <span className="text-base leading-none">{c.flag}</span>
              <span className="font-mono">{c.label}</span>
            </button>
          ))}
        </div>

        {/* City quick-select */}
        {selectedCountry && (
          <div className="space-y-1.5 pt-1">
            <label className="text-2xs font-mono text-ink-600 uppercase tracking-wider">
              City — {selectedCountry.label}
            </label>

            {/* "All cities" chip */}
            <div className="flex flex-wrap gap-1">
              <button
                onClick={() => update({ city: '' })}
                className={`px-2 py-0.5 rounded text-2xs font-mono transition-all ${
                  filters.city === ''
                    ? 'bg-accent text-ink-900 font-semibold'
                    : 'bg-surface-2 border border-surface-border text-ink-400 hover:border-ink-500 hover:text-ink-200'
                }`}
              >
                All
              </button>
              {displayedCities.map((city) => (
                <button
                  key={city}
                  onClick={() => update({ city })}
                  className={`px-2 py-0.5 rounded text-2xs font-mono transition-all ${
                    filters.city === city
                      ? 'bg-accent text-ink-900 font-semibold'
                      : 'bg-surface-2 border border-surface-border text-ink-400 hover:border-ink-500 hover:text-ink-200'
                  }`}
                >
                  {city}
                </button>
              ))}
              {(selectedCountry.cities.length > 4) && (
                <button
                  onClick={() => setShowAllCities(!showAllCities)}
                  className="px-2 py-0.5 rounded text-2xs font-mono text-ink-500 hover:text-ink-300 flex items-center gap-0.5 transition-colors"
                >
                  {showAllCities ? 'Less' : `+${selectedCountry.cities.length - 4} more`}
                  <ChevronDown
                    size={9}
                    className={`transition-transform ${showAllCities ? 'rotate-180' : ''}`}
                  />
                </button>
              )}
            </div>

            {/* Custom city input */}
            <input
              type="text"
              placeholder={`Custom city in ${selectedCountry.label}…`}
              value={filters.city}
              onChange={(e) => update({ city: e.target.value })}
              onKeyDown={(e) => e.key === 'Enter' && onSearch()}
              className="w-full text-xs"
            />
          </div>
        )}
      </div>

      {/* Min match score */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-2xs font-mono text-ink-500 uppercase tracking-wider">
            Min match score
          </label>
          <span className="font-mono text-xs text-accent tabular-nums">{filters.minScore}</span>
        </div>
        <div className="flex gap-1">
          {SCORE_PRESETS.map((s) => (
            <button
              key={s}
              onClick={() => update({ minScore: s })}
              className={`flex-1 py-1 text-2xs font-mono rounded transition-all ${
                filters.minScore === s
                  ? 'bg-accent text-ink-900 font-semibold'
                  : 'bg-surface-2 border border-surface-border text-ink-400 hover:border-ink-500 hover:text-ink-200'
              }`}
            >
              {s === 0 ? 'All' : s}
            </button>
          ))}
        </div>
      </div>

      {/* Job type — includes Internship */}
      <div className="space-y-1.5">
        <label className="text-2xs font-mono text-ink-500 uppercase tracking-wider">
          Job type
        </label>
        <div className="space-y-0.5">
          {JOB_TYPES.map((t) => (
            <button
              key={t.value}
              onClick={() => update({ jobType: t.value })}
              className={`w-full text-left px-3 py-1.5 text-xs rounded transition-all flex items-center justify-between ${
                filters.jobType === t.value
                  ? 'bg-surface-3 border border-surface-border text-ink-100'
                  : 'text-ink-500 hover:text-ink-300 hover:bg-surface-2'
              }`}
            >
              <span>{t.label}</span>
              {t.value === 'internship' && (
                <span className="text-2xs font-mono text-accent/70 border border-accent/30 px-1 rounded">
                  new
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Search button */}
      <button
        onClick={onSearch}
        disabled={loading}
        className="btn-primary w-full justify-center"
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 border border-ink-700 border-t-ink-900 rounded-full animate-spin" />
            Fetching…
          </span>
        ) : (
          <>
            <Search size={13} /> Search jobs
          </>
        )}
      </button>
    </aside>
  )
}
