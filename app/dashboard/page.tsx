import { redirect } from 'next/navigation'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import { DashboardTabs, OnboardingForm, PanelHeader } from '@/components/dashboard'
import { getDashboardData } from '@/lib/dashboard-data'
import { getManagedArtists, isLabelOwner } from '@/lib/label'
import type { Creator } from '@/types/database'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Panel del artista | Aura',
}

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const admin = createAdminClient()

  // Obtener el perfil del creador
  const { data: creatorData } = await admin
    .from('creators')
    .select('*')
    .eq('user_id', user.id)
    .single()

  if (!creatorData) {
    return <OnboardingForm userEmail={user.email} />
  }

  const creator = creatorData as unknown as Creator

  const artists = isLabelOwner(user.id) ? await getManagedArtists(creator) : undefined

  return (
    <>
      <PanelHeader creator={creator} linkLabel="Ver mi página" />
      <DashboardTabs creator={creator} artists={artists} {...await getDashboardData(creator.id)} />
    </>
  )
}
