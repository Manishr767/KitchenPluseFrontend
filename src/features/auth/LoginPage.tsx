import { Boxes, ClipboardCheck, Eye, EyeOff, Truck, Store, ArrowRight } from 'lucide-react'
import { Brand } from '@/components/layout/Brand'
import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { toApiError } from '@/api/errors'
import { Button } from '@/components/common/Button'
import { InlineAlert } from '@/components/common/States'
import { TextField } from '@/components/forms/Fields'
import { compact, isEmail, required, type FieldErrors } from '@/utils/validation'
import { useAuth } from './useAuth'

export function LoginPage() {
  const { status, login, notice } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (status === 'authenticated') return <Navigate to={from} replace />

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const found = compact({
      email: required(email, 'Email') ?? (isEmail(email) ? undefined : 'Enter a valid email address.'),
      password: password ? undefined : 'Password is required.',
    })
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length > 0) return

    setSubmitting(true)
    try {
      await login(email, password)
      navigate(from, { replace: true })
    } catch (error) {
      const apiError = toApiError(error)
      setErrors(apiError.fieldErrors)
      setFormError(apiError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="grid min-h-full lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="kp-login-art hidden flex-col justify-between p-10 text-white lg:flex xl:p-14">
        <Brand inverse />
        <div className="max-w-xl py-10">
          <p className="mb-5 flex items-center gap-2 text-xs font-semibold tracking-[.16em] text-[#f0bd76] uppercase"><span className="size-2 rounded-full bg-[#f0bd76]" />Supply operations</p>
          <h1 className="max-w-lg text-[46px] leading-[1.05] font-semibold tracking-[-.055em] xl:text-[58px]">
            Every branch.<br/><span className="text-[#f0bd76]">One workspace.</span>
          </h1>
          <p className="mt-5 max-w-md text-[16px] leading-relaxed text-[#c9dbce]">
            Track stock, manage ingredient requests and coordinate warehouse dispatch across your restaurant network.
          </p>
          <div className="mt-10 max-w-lg rounded-2xl border border-white/15 bg-white/7 p-5">
            <p className="mb-4 text-[10px] font-medium tracking-[.18em] text-[#c9dbce] uppercase">Your supply workflow</p>
            <div className="grid grid-cols-4 gap-2">
              {[
                { icon: Store, label: 'Branch' },
                { icon: Boxes, label: 'Stock' },
                { icon: ClipboardCheck, label: 'Approval' },
                { icon: Truck, label: 'Dispatch' },
              ].map(({ icon: Icon, label }, i) => (
                <div key={label} className="relative min-w-0 text-center">
                  <div className="mx-auto mb-2 grid size-12 place-items-center rounded-xl border border-white/15 bg-[#284c3b] text-[#f0bd76]"><Icon className="size-5" strokeWidth={1.7} aria-hidden="true" /></div>
                  <p className="text-xs font-medium text-[#dce8df]">{label}</p>
                  {i < 3 && <ArrowRight className="absolute top-[17px] -right-2 size-4 text-[#8eab98]" aria-hidden="true" />}
                </div>
              ))}
            </div>
          </div>
        </div>
        <p className="text-xs tracking-wide text-[#b8cbbd]">KitchenPulse · Restaurant operations platform</p>
      </div>

      <div className="flex min-w-0 items-center justify-center bg-page px-4 py-12 sm:px-8">
        <div className="kp-surface w-full max-w-md rounded-2xl border border-gray-200 bg-white px-6 py-9 sm:px-10">
          <div className="mb-8 lg:hidden"><Brand /></div>
          <p className="mb-2 text-[11px] font-semibold tracking-[.16em] text-brand-700 uppercase">Your workspace</p>
          <h2 className="text-[30px] leading-tight font-semibold tracking-[-.04em] text-gray-900">Sign in</h2>
          <p className="mt-2 text-sm leading-relaxed text-gray-500">Use the email and password for your KitchenPulse account.</p>

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            {notice && <InlineAlert tone="warning">{notice}</InlineAlert>}
            {formError && <InlineAlert>{formError}</InlineAlert>}

            <TextField
              label="Email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              autoFocus
            />
            <TextField
              label="Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="rounded-md p-1.5 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              }
            />
            <Button type="submit" loading={submitting} className="mt-1 w-full">
              Sign in
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
