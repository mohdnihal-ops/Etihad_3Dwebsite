import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  ImagePlus,
  Lock,
  Mail,
  Plane,
  User,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useAuth } from '@/features/auth/useAuth'
import { EtihadCrestColorIcon } from '@/features/landing/components/EtihadBrandIcons'
import { FIELD_BOX_CLASS, FIELD_CLASS } from '@/features/site/components/primitives'
import { gsap, MOTION_EASE } from '@/lib/gsap'

type AuthMode = 'login' | 'register'

/** Crops and scales an uploaded image cleanly to a 256x256 JPEG data URL for fast profile rendering. */
async function resizeAvatarToDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Unable to process image')

  const minSide = Math.min(bitmap.width, bitmap.height)
  const sx = (bitmap.width - minSide) * 0.5
  const sy = (bitmap.height - minSide) * 0.5
  ctx.drawImage(bitmap, sx, sy, minSide, minSide, 0, 0, size, size)
  bitmap.close()
  return canvas.toDataURL('image/jpeg', 0.84)
}

/** Realistic Etihad Guest Sign In / Create Account experience with optional photo upload and guest skip. */
export function AuthScreen() {
  const { login, register, skipLogin } = useAuth()
  const [mode, setMode] = useState<AuthMode>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [forgotNotice, setForgotNotice] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!cardRef.current) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return
    const ctx = gsap.context(() => {
      gsap.from(cardRef.current, {
        y: 20,
        opacity: 0,
        duration: 0.65,
        ease: MOTION_EASE,
        clearProps: 'transform,opacity',
      })
    }, cardRef)
    return () => ctx.revert()
  }, [])

  const handleAvatarPick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const processed = await resizeAvatarToDataUrl(file)
      setAvatarUrl(processed)
      setError(null)
    } catch {
      setError('Please choose a valid image file for your profile photo.')
    }
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setForgotNotice(false)
    setSubmitting(true)
    try {
      if (mode === 'register') {
        await register(name, email, password, avatarUrl, rememberMe)
      } else {
        await login(email, password, rememberMe)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in right now.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      aria-label="Etihad Guest sign in"
      className="relative min-h-screen flex items-center justify-center px-3 sm:px-6 py-6 sm:py-10"
    >
      <div
        ref={cardRef}
        className="w-full max-w-[980px] grid grid-cols-1 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)] gap-4 sm:gap-5 items-stretch"
      >
        {/* Left Etihad Guest Architectural Panel */}
        <div
          className="relative overflow-hidden rounded-[26px] sm:rounded-[28px] border border-white/15 p-6 sm:p-8 text-white flex flex-col justify-between shadow-[0_28px_64px_-22px_rgba(15,23,42,0.52)]"
          style={{
            background:
              'linear-gradient(160deg, #2A3945 0%, #1D2730 48%, #14171B 100%)',
          }}
        >
          <img
            src="/images/wing-horizon.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-22 mix-blend-luminosity"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(24,27,32,0.35) 0%, rgba(20,23,27,0.88) 100%)',
            }}
          />

          <div className="relative z-10 flex items-center justify-between gap-4">
            <img
              src="/images/etihad-logo.png"
              alt="Etihad Beyond Borders"
              className="h-9 sm:h-10 w-auto object-contain select-none"
            />
            <EtihadCrestColorIcon className="h-10 w-10 shrink-0" showOuterRing />
          </div>

          <div className="relative z-10 mt-8 sm:mt-12">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E6C78A]">
              Etihad Guest
            </p>
            <h1 className="mt-2 text-[28px] sm:text-[36px] font-medium tracking-[-0.03em] leading-[1.1] text-white">
              {mode === 'login' ? 'Welcome back' : 'Join Etihad Guest'}
            </h1>
            <p className="mt-3 text-[13.5px] leading-relaxed text-white/78 max-w-[38ch]">
              Sign in to manage upcoming trips, earn Etihad Guest Miles, and keep your reserved flights ready whenever you return.
            </p>
          </div>

          <ul className="relative z-10 mt-7 sm:mt-10 space-y-2.5 text-[12.5px] text-white/88">
            <li className="flex items-center gap-2.5">
              <span className="h-7 w-7 rounded-full bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                <Check className="h-3.5 w-3.5 text-[#E6C78A]" />
              </span>
              <span>Manage bookings, seats, and travel preferences</span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="h-7 w-7 rounded-full bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                <Plane className="h-3.5 w-3.5 text-[#E6C78A]" />
              </span>
              <span>Your booked and held trips stay ready in your cart</span>
            </li>
          </ul>
        </div>

        {/* Right Frosted-Glass Login / Registration Form */}
        <div className="studio-glass-panel rounded-[26px] sm:rounded-[28px] p-6 sm:p-8 flex flex-col justify-between text-[#181A1F]">
          <div>
            {/* Top utility row: Segmented Auth Switch + Skip for guests */}
            <div className="flex items-center justify-between gap-2.5">
              <div
                role="tablist"
                aria-label="Account authentication mode"
                className="flex-1 grid grid-cols-2 rounded-full bg-white/55 border border-white/85 p-1"
              >
                {(
                  [
                    { id: 'login', label: 'Sign in' },
                    { id: 'register', label: 'Create account' },
                  ] as const
                ).map((tab) => {
                  const active = mode === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setMode(tab.id)
                        setError(null)
                        setForgotNotice(false)
                      }}
                      className={`h-9 rounded-full text-[13px] font-medium transition-all cursor-pointer ${
                        active
                          ? 'bg-[#181A1F] text-white shadow-sm'
                          : 'text-slate-600 hover:text-[#181A1F]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </div>

              <button
                type="button"
                onClick={skipLogin}
                className="h-10 shrink-0 inline-flex items-center gap-1 rounded-full bg-white/65 hover:bg-white border border-white/90 px-3.5 text-[12.5px] font-medium text-[#2A3945] shadow-xs transition-colors cursor-pointer"
              >
                <span>Skip</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-5">
              <h2 className="text-[22px] sm:text-[24px] font-medium tracking-[-0.025em] text-[#181A1F]">
                {mode === 'login' ? 'Sign in to Etihad Guest' : 'Create your Etihad account'}
              </h2>
              <p className="mt-1 text-[13px] text-slate-600">
                {mode === 'login'
                  ? 'Enter your registered email address and password.'
                  : 'Fill in your details below to get started.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3">
              {mode === 'register' && (
                <>
                  {/* Optional Profile Picture Uploader */}
                  <div className="flex items-center gap-3.5 rounded-[18px] border border-white/85 bg-white/55 px-4 py-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      aria-label="Upload profile picture"
                      onChange={handleAvatarPick}
                      className="hidden"
                    />
                    <div className="relative shrink-0">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        aria-label={avatarUrl ? 'Change profile photo' : 'Add profile photo'}
                        className="h-12 w-12 rounded-full border border-white bg-[#E5EAF1] hover:bg-[#DCE3EC] overflow-hidden flex items-center justify-center text-[#2A3945] shadow-xs transition-colors cursor-pointer"
                      >
                        {avatarUrl ? (
                          <img
                            src={avatarUrl}
                            alt="Profile preview"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <ImagePlus className="h-5 w-5" strokeWidth={1.75} />
                        )}
                      </button>
                      {avatarUrl && (
                        <button
                          type="button"
                          onClick={() => setAvatarUrl(null)}
                          aria-label="Remove profile photo"
                          className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-[#181A1F] text-white flex items-center justify-center shadow cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium text-[#181A1F]">
                        Profile photo <span className="text-slate-500 font-normal">(optional)</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="mt-0.5 text-[12px] font-medium text-[#8E6936] hover:text-[#181A1F] transition-colors cursor-pointer"
                      >
                        {avatarUrl ? 'Choose another image' : 'Add image'}
                      </button>
                    </div>
                  </div>

                  <label className={FIELD_BOX_CLASS}>
                    <span className="flex items-center gap-1.5 text-[11.5px] font-medium text-slate-600">
                      <User className="h-3.5 w-3.5 text-[#2A3945]" />
                      Full name
                    </span>
                    <input
                      required
                      type="text"
                      autoComplete="name"
                      placeholder="Enter your full name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      className={FIELD_CLASS}
                    />
                  </label>
                </>
              )}

              <label className={FIELD_BOX_CLASS}>
                <span className="flex items-center gap-1.5 text-[11.5px] font-medium text-slate-600">
                  <Mail className="h-3.5 w-3.5 text-[#2A3945]" />
                  Email address
                </span>
                <input
                  required
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className={FIELD_CLASS}
                />
              </label>

              <div className={FIELD_BOX_CLASS}>
                <label
                  htmlFor="auth-password-input"
                  className="flex items-center gap-1.5 text-[11.5px] font-medium text-slate-600"
                >
                  <Lock className="h-3.5 w-3.5 text-[#2A3945]" />
                  Password
                </label>
                <div className="mt-1 flex items-center gap-2">
                  <input
                    id="auth-password-input"
                    required
                    minLength={6}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    placeholder={
                      mode === 'login' ? 'Enter your password' : 'Minimum 6 characters'
                    }
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="w-full min-w-0 bg-transparent text-[14px] font-medium text-[#181A1F] placeholder:text-slate-500 placeholder:font-normal focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="p-1 text-slate-500 hover:text-[#181A1F] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-0.5 text-[12.5px]">
                <label className="inline-flex items-center gap-2 text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    className="h-4 w-4 rounded accent-[#181A1F] cursor-pointer"
                  />
                  Keep me signed in
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setForgotNotice((prev) => !prev)}
                    className="font-medium text-[#2A3945] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>

              {forgotNotice && (
                <p className="rounded-[14px] border border-slate-300/60 bg-white/70 px-3.5 py-2.5 text-[12px] text-slate-700">
                  Please use the password set during registration or create a new Etihad Guest account.
                </p>
              )}

              {error && (
                <p
                  role="alert"
                  className="rounded-[14px] border border-[#A33A1B]/25 bg-[#A33A1B]/8 px-3.5 py-2.5 text-[12.5px] font-medium text-[#A33A1B]"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-1 w-full h-11 rounded-full bg-[#181A1F] hover:bg-[#2A3945] text-[13.5px] font-medium text-white shadow-[0_14px_30px_-10px_rgba(24,26,31,0.45)] transition-all cursor-pointer disabled:opacity-50"
              >
                {submitting
                  ? mode === 'login'
                    ? 'Signing in...'
                    : 'Creating account...'
                  : mode === 'login'
                    ? 'Sign in'
                    : 'Create account'}
              </button>
            </form>
          </div>

          <div className="mt-5 border-t border-slate-300/50 pt-4 flex flex-wrap items-center justify-between gap-2 text-[12px] text-slate-600">
            <span>
              {mode === 'login'
                ? 'Not an Etihad Guest member yet?'
                : 'Already have an Etihad Guest account?'}
            </span>
            <button
              type="button"
              onClick={skipLogin}
              className="font-medium text-[#181A1F] underline underline-offset-2 hover:text-[#2A3945] cursor-pointer"
            >
              Continue as guest
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
