'use client'

import { useState } from 'react'
import { Creator, Fan, EventItem, GalleryItem, BroadcastLog } from '@/types/database'
import type { ManagedArtist } from '@/lib/label'
import { FansListTable } from './FansListTable'
import { EventsManager } from './EventsManager'
import { ProfileEditor } from './ProfileEditor'
import { GalleryManager } from './GalleryManager'
import { BroadcastEmailForm } from './BroadcastEmailForm'
import { ArtistsManager } from './ArtistsManager'

interface DashboardTabsProps {
  creator: Creator
  fans: Fan[]
  events: EventItem[]
  galleryItems: GalleryItem[]
  broadcastLogs: BroadcastLog[]
  confirmedFansCount: number
  /** Solo llega cuando quien entra es el dueño de la disquera. */
  artists?: ManagedArtist[]
}

export function DashboardTabs({ creator, fans, events, galleryItems, broadcastLogs, confirmedFansCount, artists }: DashboardTabsProps) {
  const [activeTab, setActiveTab] = useState('page')

  // Todas quedan montadas para no perder lo que se está escribiendo al cambiar de pestaña.
  const tabs = [
    {
      id: 'page',
      label: 'Página',
      content: (
        <div className="space-y-3">
          <ProfileEditor creator={creator} />
          <GalleryManager creatorId={creator.id} items={galleryItems} />
        </div>
      ),
    },
    {
      id: 'fans',
      label: 'Fans',
      content: (
        <div className="space-y-8">
          <FansListTable fans={fans} />
          <BroadcastEmailForm creatorId={creator.id} activeFansCount={confirmedFansCount} logs={broadcastLogs} />
        </div>
      ),
    },
    { id: 'events', label: 'Conciertos', content: <EventsManager creatorId={creator.id} events={events} /> },
    ...(artists ? [{ id: 'artists', label: 'Artistas', content: <ArtistsManager artists={artists} /> }] : []),
  ]

  return (
    <div className="max-w-xl mx-auto px-5 pb-48">
      <nav aria-label="Partes de tu panel" className="flex justify-between sm:justify-start sm:gap-8 border-b border-white/15">
        {tabs.map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            aria-current={activeTab === tab.id ? 'page' : undefined}
            className={`min-h-12 -mb-px border-b-2 text-base font-semibold ${activeTab === tab.id ? 'border-white text-white' : 'border-transparent text-neutral-400 hover:text-white'}`}
          >
            {tab.label}
          </button>
        ))}
      </nav>
      {tabs.map(tab => (
        <div key={tab.id} hidden={activeTab !== tab.id} className="pt-6">{tab.content}</div>
      ))}
    </div>
  )
}
