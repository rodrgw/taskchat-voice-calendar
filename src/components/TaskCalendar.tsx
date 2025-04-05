
import React, { useState, useEffect } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { fetchCalendarEvents } from '@/utils/calendarUtils';
import { fetchFlightPrices } from '@/utils/flightUtils';
import { CalendarEvent, FlightPrice } from '@/types';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface TaskCalendarProps {
  mode?: 'regular' | 'flights';
}

const TaskCalendar: React.FC<TaskCalendarProps> = ({ mode = 'regular' }) => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [flightPrices, setFlightPrices] = useState<FlightPrice[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [eventsForSelectedDate, setEventsForSelectedDate] = useState<CalendarEvent[]>([]);
  const [flightsForSelectedDate, setFlightsForSelectedDate] = useState<FlightPrice[]>([]);
  const [originCity, setOriginCity] = useState<string>('SAO');
  const [destinationCity, setDestinationCity] = useState<string>('RIO');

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
    const loadFlightPrices = async () => {
      const today = new Date();
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      
      const prices = await fetchFlightPrices(originCity, destinationCity, startOfMonth, endOfMonth);
      setFlightPrices(prices);
    };
    
    if (mode === 'flights') {
      loadFlightPrices();
    }
  }, [originCity, destinationCity, mode]);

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
    
    // Filter flight prices for the selected date
    const filteredFlights = flightPrices.filter(flight => {
      const flightDate = new Date(flight.departureDate);
      return (
        flightDate.getDate() === selectedDate.getDate() &&
        flightDate.getMonth() === selectedDate.getMonth() &&
        flightDate.getFullYear() === selectedDate.getFullYear()
      );
    });
    
    setEventsForSelectedDate(filteredEvents);
    setFlightsForSelectedDate(filteredFlights);
  }, [selectedDate, events, flightPrices]);

  // Calculate days with events for highlighting in calendar
  const getDaysWithEvents = () => {
    if (mode === 'regular') {
      return events.map(event => {
        const date = new Date(event.start);
        return new Date(date.getFullYear(), date.getMonth(), date.getDate());
      });
    } else {
      return flightPrices.map(flight => {
        const date = new Date(flight.departureDate);
        return new Date(date.getFullYear(), date.getMonth(), date.getDate());
      });
    }
  };

  // Get cheapest flight price for a specific date
  const getCheapestPriceForDate = (date: Date) => {
    const formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    
    const flights = flightPrices.filter(flight => {
      const flightDate = new Date(flight.departureDate);
      return (
        flightDate.getDate() === date.getDate() &&
        flightDate.getMonth() === date.getMonth() &&
        flightDate.getFullYear() === date.getFullYear()
      );
    });
    
    if (flights.length === 0) return null;
    
    // Find cheapest flight
    const cheapestFlight = flights.reduce((prev, current) => 
      prev.price < current.price ? prev : current
    );
    
    return cheapestFlight.price;
  };

  if (mode === 'regular') {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Calendário de Eventos</CardTitle>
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
  } else {
    return (
      <Card className="w-full">
        <CardHeader>
          <div className="flex flex-col space-y-4">
            <CardTitle>Calendário de Voos</CardTitle>
            
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
              <div className="flex flex-col space-y-1 flex-1">
                <label className="text-sm">Origem</label>
                <Select value={originCity} onValueChange={setOriginCity}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a origem" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SAO">São Paulo</SelectItem>
                    <SelectItem value="RIO">Rio de Janeiro</SelectItem>
                    <SelectItem value="BSB">Brasília</SelectItem>
                    <SelectItem value="SSA">Salvador</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex flex-col space-y-1 flex-1">
                <label className="text-sm">Destino</label>
                <Select value={destinationCity} onValueChange={setDestinationCity}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o destino" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SAO">São Paulo</SelectItem>
                    <SelectItem value="RIO">Rio de Janeiro</SelectItem>
                    <SelectItem value="BSB">Brasília</SelectItem>
                    <SelectItem value="SSA">Salvador</SelectItem>
                    <SelectItem value="NYC">Nova York</SelectItem>
                    <SelectItem value="MIA">Miami</SelectItem>
                    <SelectItem value="LON">Londres</SelectItem>
                    <SelectItem value="PAR">Paris</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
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
            components={{
              DayContent: (props) => {
                const date = props.date;
                const cheapestPrice = getCheapestPriceForDate(date);
                
                return (
                  <div className="flex flex-col items-center justify-center h-full">
                    <div>{props.date.getDate()}</div>
                    {cheapestPrice && (
                      <div className="text-[10px] mt-1 text-primary">
                        R${cheapestPrice}
                      </div>
                    )}
                  </div>
                );
              }
            }}
          />
          
          <div className="mt-6">
            <h3 className="font-medium text-lg mb-2">
              {selectedDate ? (
                `Voos para ${selectedDate.toLocaleDateString()}`
              ) : (
                'Selecione uma data para ver os voos'
              )}
            </h3>
            
            {flightsForSelectedDate.length > 0 ? (
              <ul className="space-y-2">
                {flightsForSelectedDate.map(flight => (
                  <li key={flight.id} className="p-2 border rounded-md">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium">{flight.airline} - {flight.flightNumber}</p>
                        <p className="text-sm text-muted-foreground">
                          {originCity} → {destinationCity} | {new Date(flight.departureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <Badge variant="outline" className="bg-primary/10 text-primary">
                        R$ {flight.price}
                      </Badge>
                    </div>
                    {flight.duration && (
                      <p className="text-sm mt-1 text-muted-foreground">Duração: {flight.duration}</p>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">Não há voos disponíveis para este dia.</p>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }
};

export default TaskCalendar;
