import { useState, useEffect, FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff, ArrowLeft, Loader2 } from 'lucide-react'
import { authApi } from '../lib/api'
import { setAuth, isAuthenticated } from '../lib/auth'

type Mode = 'login' | 'signup'
type FieldState = 'idle' | 'error' | 'valid'

export default function Auth() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [mode, setMode] = useState<Mode>(params.get('mode') === 'signup' ? 'signup' : 'login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [fieldState, setFieldState] = useState<Record<string, FieldState>>({})

  useEffect(() => {
    if (isAuthenticated()) navigate('/dashboard')
  }, [navigate])

  function validate(): boolean {
    const states: Record<string, FieldState> = {}
    let ok = true
    if (!email.includes('@')) { states.email = 'error'; ok = false }
    else states.email = 'valid'
    if (password.length < 8) { states.password = 'error'; ok = false }
    else states.password = 'valid'
    if (mode === 'signup' && name.trim().length < 2) { states.name = 'error'; ok = false }
    else if (mode === 'signup') states.name = 'valid'
    setFieldState(states)
    return ok
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!validate()) return
    setLoading(true)
    try {
      const res = mode === 'login'
        ? await authApi.login(email, password)
        : await authApi.signup(email, password, name)
      setAuth(res.data.access_token, res.data.user)
      navigate(res.data.user.profile_complete ? '/dashboard' : '/upload')
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Something went wrong. Check your credentials.'
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg))
    } finally {
      setLoading(false)
    }
  }

  function inputClass(field: string) {
    const state = fieldState[field]
    const base = 'w-full bg-surface-2 border text-ink-100 placeholder-ink-500 rounded px-3 py-2.5 text-sm transition-all duration-150 focus:outline-none focus:ring-1'
    if (state === 'error') return `${base} border-signal-red/60 focus:border-signal-red focus:ring-signal-red/30`
    if (state === 'valid') return `${base} border-signal-green/40 focus:border-signal-green/60 focus:ring-signal-green/20`
    return `${base} border-surface-border focus:border-accent focus:ring-accent/30`
  }

  return (
    <div className="min-h-screen bg-surface-0 flex flex-col">
      {/* Nav bar */}
      <nav className="border-b border-surface-border">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center">
          <button onClick={() => navigate('/')} className="btn-ghost text-xs py-1.5 px-2 -ml-2">
            <ArrowLeft size={14} /> Back
          </button>
        </div>
      </nav>

      <div className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-sm">
          {/* Header */}
          <div className="mb-8">
            <span className="font-mono text-xs text-accent tracking-wider">SmartJobMatch</span>
            <h1 className="text-2xl font-semibold text-ink-50 mt-2">
              {mode === 'login' ? 'Sign in to your account' : 'Create an account'}
            </h1>
            <p className="text-sm text-ink-400 mt-1">
              {mode === 'login'
                ? 'Your resume and match history are waiting.'
                : 'Upload once. Match continuously.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-ink-300 mb-1.5" htmlFor="name">
                  Full name
                </label>
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Jane Smith"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass('name')}
                  aria-invalid={fieldState.name === 'error'}
                />
                {fieldState.name === 'error' && (
                  <p className="text-2xs text-signal-red mt-1">Enter your full name</p>
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-ink-300 mb-1.5" htmlFor="email">
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass('email')}
                aria-invalid={fieldState.email === 'error'}
              />
              {fieldState.email === 'error' && (
                <p className="text-2xs text-signal-red mt-1">Enter a valid email address</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-300 mb-1.5" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPass ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  placeholder={mode === 'signup' ? 'At least 8 characters' : '••••••••'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${inputClass('password')} pr-10`}
                  aria-invalid={fieldState.password === 'error'}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-500 hover:text-ink-300 transition-colors"
                  tabIndex={-1}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {fieldState.password === 'error' && (
                <p className="text-2xs text-signal-red mt-1">Password must be at least 8 characters</p>
              )}
            </div>

            {error && (
              <div className="bg-signal-red-dim/20 border border-signal-red/30 rounded px-3 py-2.5 text-xs text-signal-red animate-fade-in">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center mt-2"
            >
              {loading && <Loader2 size={14} className="animate-spin" />}
              {mode === 'login' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <span className="text-xs text-ink-500">
              {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}
            </span>{' '}
            <button
              onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); setFieldState({}) }}
              className="text-xs text-accent hover:text-amber-400 transition-colors font-medium"
            >
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
