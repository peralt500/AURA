'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { isLabelOwner } from '@/lib/label'
import { isLetterId, removeLetter } from '@/lib/letters'

export async function deleteLetter(id: string): Promise<{ error?: string }> {
  const { data: { user } } = await createClient().auth.getUser()
  if (!isLabelOwner(user?.id)) return { error: 'Solo el dueño de la disquera puede hacer esto.' }
  if (!isLetterId(id)) return { error: 'No encontré esa letra.' }
  if (await removeLetter(id)) return { error: 'No se pudo borrar. Intenta de nuevo.' }
  revalidatePath('/dashboard/rincon-records')
  return {}
}
