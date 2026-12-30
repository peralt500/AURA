import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { DashboardTabs } from '@/components/dashboard'
import { createAdminClient } from '@/lib/supabase/server'
import { getDashboardData } from '@/lib/dashboard-data'
import { getEditableCreatorId } from '@/lib/label'
import type { Creator } from '@/types/database'

export default async function ManagedArtistPage({ params }: { params: { id: string } }) {
  const id = await getEditableCreatorId(params.id).catch(() => null)
  if (!id) notFound()

  const { data } = await createAdminClient().from('creators').select('*').eq('id', id).single()
  if (!data) notFound()
  const creator = data as unknown as Creator

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <Link href="/dashboard" className="h-11 inline-flex items-center gap-2 text-sm text-neutral-300">
        <ArrowLeft className="w-4 h-4" />
        Volver a mi panel
      </Link>
      <div className="mb-8 mt-2 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">{creator.display_name}</h2>
        <Link href={`/${creator.username}`} className="h-11 px-4 rounded-xl bg-white/10 text-sm font-medium flex items-center">
          Ver su página
        </Link>
      </div>
      <DashboardTabs creator={creator} managed {...await getDashboardData(creator.id)} />
    </div>
  )
}
