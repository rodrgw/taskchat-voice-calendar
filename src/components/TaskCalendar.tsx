
import React, { useState, useEffect } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { fetchCalendarEvents } from '@/utils/calendarUtils';
import { CalendarEvent } from '@/types';

const TaskCalendar: React.FC = () => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [eventsForSelectedDate, setEventsForSelectedDate] = useState<CalendarEvent[]>([]);

  useEffect(() => {
    const loadEvents = async () => {
      // Calculate start/end date for current month
      const today = new Date();
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      
      const fetchedEvents = await fetchCalendarEvents(startOfMonth, endOfMonth);
      setEvents(fetchedEvents);
    };
    
    loadEvents();
  }, []);

  useEffect(() => {
    if (!selectedDate) return;
    
    // Filter events for the selected date
    const filteredEvents = events.filter(event => {
      const eventDate = new Date(event.start);
      return (
        eventDate.getDate() === selectedDate.getDate() &&
        eventDate.getMonth() === selectedDate.getMonth() &&
        eventDate.getFullYear() === selectedDate.getFullYear()
      );
    });
    
    setEventsForSelectedDate(filteredEvents);
  }, [selectedDate, events]);

  // Calculate days with events for highlighting in calendar
  const getDaysWithEvents = () => {
    return events.map(event => {
      const date = new Date(event.start);
      return new Date(date.getFullYear(), date.getMonth(), date.getDate());
    });
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Calendário</CardTitle>
      </CardHeader>
      <CardContent className="pb-6">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={setSelectedDate}
          className="rounded-md border"
          modifiers={{
            booked: getDaysWithEvents(),
          }}
          modifiersStyles={{
            booked: { 
              fontWeight: 'bold', 
              backgroundColor: 'hsl(var(--primary) / 0.1)',
              color: 'hsl(var(--primary))',
            },
          }}
        />
        
        <div className="mt-6">
          <h3 className="font-medium text-lg mb-2">
            {selectedDate ? (
              `Eventos para ${selectedDate.toLocaleDateString()}`
            ) : (
              'Selecione uma data para ver os eventos'
            )}
          </h3>
          
          {eventsForSelectedDate.length > 0 ? (
            <ul className="space-y-2">
              {eventsForSelectedDate.map(event => (
                <li key={event.id} className="p-2 border rounded-md">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium">{event.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(event.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                        {new Date(event.end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    {event.recurrence && (
                      <Badge variant="outline">{event.recurrence}</Badge>
                    )}
                  </div>
                  {event.notes && (
                    <p className="text-sm mt-1 text-muted-foreground">{event.notes}</p>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">Não há eventos para este dia.</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default TaskCalendar;
