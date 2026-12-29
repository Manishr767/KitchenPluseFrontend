import { useMutation } from '@tanstack/react-query'
import { Camera, Eye, EyeOff, Mail, ShieldCheck, MapPin, CalendarDays, Check, Trash2, Upload } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { changeOwnPassword } from '@/api/auth.api'
import { toApiError } from '@/api/errors'
import { Button } from '@/components/common/Button'
import { Card } from '@/components/common/Card'
import { PageHeader } from '@/components/common/PageHeader'
import { InlineAlert } from '@/components/common/States'
import { StatusBadge } from '@/components/common/StatusBadge'
import { useToast } from '@/components/common/useToast'
import { TextField } from '@/components/forms/Fields'
import { formatDateTime, roleLabel } from '@/utils/format'
import { compact, validatePassword, type FieldErrors } from '@/utils/validation'
import { useCurrentUser } from './useAuth'
import { useBranch } from '@/features/branches/queries'
import { preparePhoto, useProfilePhoto, useSaveProfilePhoto } from './profilePhoto'
import { ProfileAvatar } from '@/components/common/ProfileAvatar'

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-3 gap-4 py-2.5 text-sm">
      <dt className="text-gray-500">{label}</dt>
      <dd className="col-span-2 text-gray-900">{children}</dd>
    </div>
  )
}

export function ProfilePage() {
  const user = useCurrentUser()
  const toast = useToast()
  const photo = useProfilePhoto()
  const savePhoto = useSaveProfilePhoto()
  const branch = useBranch(user.branchId)
  const [draftPhoto, setDraftPhoto] = useState<string | null>(null)
  const [photoError, setPhotoError] = useState('')
  const [preparing, setPreparing] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)
  const [tab, setTab] = useState<'overview'|'security'>('overview')
  const branchName = user.branchId ? branch.data?.name ?? `Branch #${user.branchId}` : 'Head office / organization'
  async function selectPhoto(file?: File) {
    if (!file) return
    setTab('overview'); setPhotoError(''); setPreparing(true)
    try { setDraftPhoto(await preparePhoto(file)) }
    catch (error) { setPhotoError(error instanceof Error ? error.message : 'Unable to open this image.') }
    finally { setPreparing(false); if(fileInput.current) fileInput.current.value = '' }
  }
  async function persistPhoto(data: string | null) {
    setPhotoError('')
    try {
      await savePhoto.mutateAsync(data)
      setDraftPhoto(null)
      toast.success(data ? 'Profile photo updated.' : 'Profile photo removed.')
    } catch(error) { setPhotoError(toApiError(error).message) }
  }
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: changeOwnPassword,
    onSuccess: () => {
      setCurrent('')
      setNext('')
      setConfirm('')
      setErrors({})
      setFormError(null)
      toast.success('Password changed.')
    },
    onError: (error) => {
      const apiError = toApiError(error)
      setErrors(apiError.fieldErrors)
      setFormError(apiError.message)
    },
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const found = compact({
      currentPassword: current ? undefined : 'Enter your current password.',
      ...validatePassword(next, 'newPassword'),
      confirm: confirm === next ? undefined : 'Passwords don’t match.',
    })
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length > 0) return
    mutation.mutate({ currentPassword: current, newPassword: next })
  }

  const toggle = (
    <button
      type="button"
      onClick={() => setShow((s) => !s)}
      aria-label={show ? 'Hide passwords' : 'Show passwords'}
      className="rounded-md p-1.5 text-gray-400 hover:text-gray-600"
    >
      {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
    </button>
  )

  return (
    <>
      <PageHeader title="My profile" description="Manage your employee identity and account." />
      <section className="kp-profile-card kp-surface mb-5 overflow-hidden rounded-lg border border-gray-200 bg-white">
        <div className="kp-profile-cover" aria-hidden="true"><span className="kp-cover-label"><small>EMPLOYEE DIRECTORY</small>KitchenPulse</span></div>
        <div className="relative px-5 pb-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="relative -mt-14">
              <ProfileAvatar name={user.name} dataUrl={draftPhoto ?? photo.data?.dataUrl} className="kp-profile-large" />
              <button type="button" aria-label="Choose profile photo" onClick={()=>fileInput.current?.click()} disabled={preparing||savePhoto.isPending} className="kp-photo-camera"><Camera size={19}/></button>
            </div>
            <div className="flex items-center gap-2 pb-1"><StatusBadge active={user.active}/><span className="rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700"><ShieldCheck size={14} className="mr-1 inline"/>Work account</span></div>
          </div>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-gray-900">{user.name}</h2>
          <p className="mt-1 text-base font-medium text-gray-600">{roleLabel(user.role)} · KitchenPulse</p>
          <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-500"><span><MapPin size={15} className="mr-1 inline"/>{branchName}</span><span><CalendarDays size={15} className="mr-1 inline"/>Member since {formatDateTime(user.createdAt)}</span></p>
          <div className="mt-5 flex flex-wrap gap-1 border-t border-gray-200 pt-1">
            <button className="kp-profile-tab" type="button" aria-pressed={tab==='overview'} onClick={()=>setTab('overview')}>Overview</button>
            <button className="kp-profile-tab" type="button" aria-pressed={tab==='security'} onClick={()=>setTab('security')}>Account security</button>
          </div>
        </div>
      </section>
      <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" aria-label="Profile photo file" className="sr-only" onChange={e=>void selectPhoto(e.target.files?.[0])}/>
      {tab==='overview'?<div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <Card title="About" description="Your work account information">
          <dl className="divide-y divide-gray-100">
            <Row label="Name">{user.name}</Row>
            <Row label="Email"><span className="break-all"><Mail size={14} className="mr-1 inline"/>{user.email}</span></Row>
            <Row label="Role">{roleLabel(user.role)}</Row>
            <Row label="Branch">{branchName}</Row>
            <Row label="Status"><StatusBadge active={user.active}/></Row>
          </dl>
          <p className="mt-4 text-xs text-gray-500">Account and access changes are managed by your administrator.</p>
        </Card>
        <Card title="Profile photo" description="Make your workspace recognizably yours.">
          <div className="flex items-center gap-4">
            <ProfileAvatar name={user.name} dataUrl={draftPhoto ?? photo.data?.dataUrl} className="kp-photo-preview"/>
            <div><p className="text-sm font-medium text-gray-800">{draftPhoto?'Ready to save':photo.data?.dataUrl?'Current photo':'Add your photo'}</p><p className="mt-1 text-xs text-gray-500">JPEG, PNG or WebP · up to 8 MB</p></div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button variant="secondary" icon={<Upload size={15}/>} onClick={()=>fileInput.current?.click()} disabled={preparing||savePhoto.isPending}>Choose photo</Button>
            {draftPhoto&&<><Button icon={<Check size={16}/>} onClick={()=>void persistPhoto(draftPhoto)} loading={savePhoto.isPending}>Save photo</Button><Button variant="ghost" onClick={()=>setDraftPhoto(null)}>Cancel</Button></>}
            {!draftPhoto&&photo.data?.dataUrl&&<Button variant="ghost" icon={<Trash2 size={15}/>} onClick={()=>void persistPhoto(null)} loading={savePhoto.isPending}>Remove photo</Button>}
          </div>
          {preparing&&<p className="mt-3 text-sm text-gray-500">Preparing photo…</p>}
          {photoError&&<div className="mt-3"><InlineAlert>{photoError}</InlineAlert></div>}
          {photo.isError&&<p className="mt-3 text-xs text-gray-500">Photo storage is unavailable. The updated backend must be running to save a photo.</p>}
          <p className="mt-4 text-xs text-gray-500">Only your own profile photo can be changed. Photos are not part of the staff directory.</p>
        </Card>
      </div>:<div className="max-w-3xl">
        <Card title="Change password" description="Use 8 to 72 characters.">
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {formError && <InlineAlert>{formError}</InlineAlert>}
            <TextField
              label="Current password"
              type={show ? 'text' : 'password'}
              autoComplete="current-password"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              error={errors.currentPassword}
              trailing={toggle}
            />
            <TextField
              label="New password"
              type={show ? 'text' : 'password'}
              autoComplete="new-password"
              value={next}
              onChange={(e) => setNext(e.target.value)}
              error={errors.newPassword}
            />
            <TextField
              label="Confirm new password"
              type={show ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              error={errors.confirm}
            />
            <Button type="submit" loading={mutation.isPending}>
              Change password
            </Button>
          </form>
        </Card>
      </div>}
    </>
  )
}
