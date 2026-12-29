import { EventItem } from '@/types/database'
import { MapPin, Ticket } from 'lucide-react'
import { format, isPast } from 'date-fns'
import { es } from 'date-fns/locale'

interface EventsAgendaProps {
  events: EventItem[]
}

export function EventsAgenda({ events }: EventsAgendaProps) {
  // Filtrar eventos pasados si se desea, o mostrarlos atenuados. Aquí mostraremos futuros.
  const upcomingEvents = events
    .filter(e => !isPast(new Date(e.event_date)))
    .sort((a, b) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime())

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-white">Próximos conciertos</h2>

      {upcomingEvents.length === 0 ? (
        <p className="text-neutral-400">Todavía no hay fechas. Toca "Avísame" y te enteras primero.</p>
      ) : (
        <div className="space-y-3">
          {upcomingEvents.map((event) => {
            const dateObj = new Date(event.event_date)
            return (
              <div 
                key={event.id}
                className="bg-neutral-900 p-4 rounded-xl flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center"
              >
                <div className="flex gap-4 items-center">
                  <div className="flex flex-col items-center justify-center w-14 h-14 bg-white/5 rounded-xl border border-white/10 shrink-0">
                    <span className="text-xs font-semibold text-neutral-400 uppercase leading-none mb-1">
                      {format(dateObj, 'MMM', { locale: es })}
                    </span>
                    <span className="text-lg font-bold leading-none">
                      {format(dateObj, 'dd')}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">
                      {event.title}
                    </h3>
                    {event.location && (
                      <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {event.location}
                      </p>
                    )}
                  </div>
                </div>
                
                {event.ticket_url && (
                  <a 
                    href={event.ticket_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto mt-2 sm:mt-0 px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white text-sm font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
                  >
                    <Ticket className="w-4 h-4" />
                    Boletos
                  </a>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
