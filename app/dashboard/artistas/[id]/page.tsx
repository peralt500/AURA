import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { DashboardTabs, PanelHeader } from '@/components/dashboard'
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
    <>
      <div className="max-w-xl mx-auto px-5">
        <Link href="/dashboard/rincon-records" className="h-12 inline-flex items-center gap-2 text-sm font-medium">
          <ArrowLeft className="w-4 h-4" />
          Volver a Rincon Records
        </Link>
      </div>
      <PanelHeader creator={creator} linkLabel="Ver su página" />
      <DashboardTabs creator={creator} {...await getDashboardData(creator.id)} />
    </>
  )
}
