import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/api/client'
import { useCurrentUser } from './useAuth'

const PATH = '/api/users/me/photo'
type Photo = { dataUrl: string | null }
export function useProfilePhoto() {
  const user = useCurrentUser()
  return useQuery({
    queryKey: ['profile-photo', user.id],
    queryFn: async () => (await api.get<Photo>(PATH)).data,
    staleTime: 60_000,
    retry: false,
  })
}
export function useSaveProfilePhoto() {
  const user = useCurrentUser()
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (dataUrl: string | null): Promise<Photo> => {
      if (dataUrl === null) { await api.delete(PATH); return { dataUrl: null } }
      return (await api.put<Photo>(PATH, { dataUrl })).data
    },
    onSuccess: data => client.setQueryData(['profile-photo', user.id], data),
  })
}

// Files stay in the browser until the user clicks Save. Re-encode to a bounded square JPEG.
export async function preparePhoto(file: File): Promise<string> {
  if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) {
    throw new Error('Choose a JPEG, PNG or WebP photo under 8 MB.')
  }
  const bitmap = await createImageBitmap(file)
  try {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 384
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Your browser could not prepare the photo.')
    const size = Math.min(bitmap.width, bitmap.height)
    ctx.fillStyle = '#fff'; ctx.fillRect(0,0,384,384)
    ctx.drawImage(bitmap, (bitmap.width-size)/2,(bitmap.height-size)/2,size,size,0,0,384,384)
    return canvas.toDataURL('image/jpeg', .87)
  } finally { bitmap.close() }
}
