'use client'

import { useState } from 'react'
import { Users, Calendar, User, Mail, Mic2 } from 'lucide-react'
import { Creator, Fan, EventItem, GalleryItem, BroadcastLog } from '@/types/database'
import { FansListTable } from './FansListTable'
import { EventsManager } from './EventsManager'
import { ProfileEditor } from './ProfileEditor'
import { GalleryManager } from './GalleryManager'
import { BroadcastEmailForm } from './BroadcastEmailForm'
import { ArtistsManager } from './ArtistsManager'
import type { ManagedArtist } from '@/lib/label'

interface DashboardTabsProps {
  creator: Creator
  fans: Fan[]
  events: EventItem[]
  galleryItems: GalleryItem[]
  broadcastLogs: BroadcastLog[]
  confirmedFansCount: number
  upcomingEventsCount: number
  /** El dueño de la disquera está editando la página de otro artista. */
  managed?: boolean
  /** Solo llega cuando quien entra es el dueño de la disquera. */
  artists?: ManagedArtist[]
}

export function DashboardTabs({
  creator, fans, events, galleryItems, broadcastLogs, confirmedFansCount, upcomingEventsCount, managed = false, artists
}: DashboardTabsProps) {
  const tabs = [
    { id: 'page', label: managed ? 'Página' : 'Mi página', icon: User },
    { id: 'fans', label: managed ? 'Fans' : 'Mis fans', icon: Users },
    { id: 'events', label: managed ? 'Conciertos' : 'Mis conciertos', icon: Calendar },
    ...(artists ? [{ id: 'artists', label: 'Mis artistas', icon: Mic2 }] : []),
  ]
  const [activeTab, setActiveTab] = useState('page')

  return (
    <div className="space-y-6">
      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {[
          { label: 'Fans confirmados', value: confirmedFansCount, icon: Users, color: 'text-purple-400', bg: 'bg-purple-400/10' },
          { label: 'Próximos conciertos', value: upcomingEventsCount, icon: Calendar, color: 'text-blue-400', bg: 'bg-blue-400/10' },
          { label: 'Correos enviados', value: broadcastLogs.length, icon: Mail, color: 'text-green-400', bg: 'bg-green-400/10' },
        ].map(stat => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="glass-card p-5 rounded-2xl border border-white/5 flex items-center gap-4">
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <Icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Tab nav */}
      <div className="grid grid-cols-2 sm:flex gap-1 p-1 bg-white/5 rounded-2xl">
        {tabs.map(tab => {
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3 min-h-11 rounded-xl text-sm font-medium transition-all whitespace-nowrap flex-1 justify-center ${
                activeTab === tab.id
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/25'
                  : 'text-muted-foreground hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-4 h-4 hidden sm:block" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* Tab content */}
      <div>
        {activeTab === 'page' && (
          <div className="space-y-10">
            <ProfileEditor creator={creator} />
            <GalleryManager creatorId={creator.id} items={galleryItems} />
          </div>
        )}
        {activeTab === 'fans' && (
          <div className="space-y-10">
            <FansListTable fans={fans} />
            <BroadcastEmailForm creatorId={creator.id} activeFansCount={confirmedFansCount} logs={broadcastLogs} />
          </div>
        )}
        {activeTab === 'events' && <EventsManager creatorId={creator.id} events={events} />}
        {activeTab === 'artists' && artists && <ArtistsManager artists={artists} />}
      </div>
    </div>
  )
}
