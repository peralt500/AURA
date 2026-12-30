import { createAdminClient } from '@/lib/supabase/server'
import type { Fan, EventItem, GalleryItem, BroadcastLog } from '@/types/database'

export async function getDashboardData(creatorId: string) {
  const admin = createAdminClient()
  const [{ data: fans }, { data: events }, { data: gallery }, { data: logs }] = await Promise.all([
    admin.from('fans').select('*').eq('creator_id', creatorId).order('created_at', { ascending: false }),
    admin.from('events').select('*').eq('creator_id', creatorId).order('event_date', { ascending: true }),
    admin.from('gallery_items').select('*').eq('creator_id', creatorId).order('sort_order', { ascending: true }),
    admin.from('broadcast_logs').select('*').eq('creator_id', creatorId).order('sent_at', { ascending: false }),
  ])
  const now = new Date()
  return {
    fans: (fans || []) as Fan[],
    events: (events || []) as EventItem[],
    galleryItems: (gallery || []) as GalleryItem[],
    broadcastLogs: (logs || []) as BroadcastLog[],
    confirmedFansCount: ((fans || []) as Fan[]).filter(f => f.confirmed_at && !f.unsubscribed_at).length,
    upcomingEventsCount: ((events || []) as EventItem[]).filter(e => new Date(e.event_date) > now).length,
  }
}
