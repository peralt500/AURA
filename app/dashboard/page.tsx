import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/server'
import { DashboardTabs, OnboardingForm } from '@/components/dashboard'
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
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Welcome header */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold">Hola, {creator.display_name}</h2>
        <p className="text-muted-foreground text-sm mt-1">
          Tu página, tus fans y tus conciertos.
        </p>
      </div>

      <DashboardTabs creator={creator} artists={artists} {...await getDashboardData(creator.id)} />
    </div>
  )
}
