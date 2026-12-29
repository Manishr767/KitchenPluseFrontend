import { Eye, EyeOff } from 'lucide-react'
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
    <div className="flex min-h-full flex-col bg-page">
      <header className="flex h-16 items-center border-b border-gray-200 bg-white px-6"><Brand /></header>
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-[420px] rounded-lg border border-gray-200 bg-white px-7 py-8 shadow-sm sm:px-9">
          <h1 className="text-[25px] leading-tight font-semibold tracking-tight text-gray-900">Sign in</h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-500">Enter your KitchenPulse credentials to access your restaurant workspace.</p>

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
      </main>
      <footer className="border-t border-gray-200 bg-white px-6 py-4 text-center text-xs text-gray-500">KitchenPulse · Restaurant inventory and supply management</footer>
    </div>
  )
}
