export function ProfileAvatar({ name, dataUrl, className = '' }: { name: string; dataUrl?: string | null; className?: string }) {
  const initials = name.trim().split(/\s+/).slice(0,2).map(word => word[0]?.toUpperCase()).join('')
  const safe = dataUrl?.startsWith('data:image/jpeg;base64,')
  return <span className={`kp-profile-avatar ${className}`}>{safe ? <img src={dataUrl!} alt="" /> : <span aria-hidden="true">{initials || '?'}</span>}</span>
}
