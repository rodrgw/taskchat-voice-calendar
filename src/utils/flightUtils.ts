
import { FlightPrice } from "@/types";

/**
 * Fetches flight prices based on origin, destination, start date and end date
 * This is currently a mock implementation that should be replaced with the actual
 * Skyscanner (Travelpayouts) API integration
 */
export const fetchFlightPrices = async (
  origin: string,
  destination: string,
  startDate: Date,
  endDate: Date
): Promise<FlightPrice[]> => {
  // Mock data - this should be replaced with actual API call
  console.log(`Fetching flight prices from ${origin} to ${destination} between ${startDate} and ${endDate}`);
  
  // For demo purposes, generate random flight data
  const flights: FlightPrice[] = [];
  const currentDate = new Date(startDate);
  
  while (currentDate <= endDate) {
    // Create 0-3 flights per day
    const flightsPerDay = Math.floor(Math.random() * 4);
    
    for (let i = 0; i < flightsPerDay; i++) {
      const departureHour = 6 + Math.floor(Math.random() * 14); // Between 6 AM and 8 PM
      const departureTime = new Date(currentDate);
      departureTime.setHours(departureHour, Math.floor(Math.random() * 60));
      
      // Generate random price between 200 and 800
      const price = Math.floor(Math.random() * 600) + 200;
      
      // Random duration between 1h30m and 5h
      const durationMinutes = 90 + Math.floor(Math.random() * 210);
      const hours = Math.floor(durationMinutes / 60);
      const minutes = durationMinutes % 60;
      const duration = `${hours}h ${minutes}m`;
      
      // Random number of stops (0, 1, or 2)
      const numStops = Math.floor(Math.random() * 3);
      
      // Airlines list
      const airlines = ["LATAM", "GOL", "AZUL", "TAP", "Emirates", "American Airlines"];
      const airline = airlines[Math.floor(Math.random() * airlines.length)];
      
      // Generate flight number
      const flightNumber = `${airline.substring(0, 2).toUpperCase()}${1000 + Math.floor(Math.random() * 9000)}`;
      
      flights.push({
        id: `flight-${currentDate.toISOString()}-${i}`,
        origin,
        destination,
        departureDate: new Date(currentDate),
        departureTime,
        price,
        airline,
        flightNumber,
        duration,
        numStops
      });
    }
    
    // Move to next day
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return flights;
};

/**
 * Interface for actual Skyscanner/Travelpayouts API implementation
 * To be implemented when API access is available
 */
export interface TravelAPIConfig {
  apiKey: string;
  endpoint: string;
  currency: string;
  locale: string;
}

/**
 * This function should be implemented to make real API calls to Skyscanner/Travelpayouts
 * Currently a placeholder for future implementation
 */
export const initializeTravelAPI = (config: TravelAPIConfig) => {
  console.log("Travel API initialized with config:", config);
  // Implementation will depend on the specific API requirements
};

/**
 * Format price to display in local currency
 */
export const formatPrice = (price: number, currency: string = 'BRL'): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency
  }).format(price);
};

/**
 * Get airport or city name by code
 */
export const getAirportName = (code: string): string => {
  const airports: Record<string, string> = {
    'SAO': 'São Paulo',
    'RIO': 'Rio de Janeiro',
    'BSB': 'Brasília',
    'SSA': 'Salvador',
    'NYC': 'Nova York',
    'MIA': 'Miami',
    'LON': 'Londres',
    'PAR': 'Paris'
  };
  
  return airports[code] || code;
};

