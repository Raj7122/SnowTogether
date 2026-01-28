import { v4 as uuidv4 } from 'uuid';

const mockVolunteers = [
  {
    id: uuidv4(),
    name: 'Marcus Johnson',
    currentLocation: { lat: 40.7831, lng: -73.9712 }, // Upper West Side
    status: 'available',
  },
  {
    id: uuidv4(),
    name: 'Sarah Chen',
    currentLocation: { lat: 40.7282, lng: -73.7949 }, // Queens
    status: 'available',
  },
  {
    id: uuidv4(),
    name: 'David Rodriguez',
    currentLocation: { lat: 40.6782, lng: -73.9442 }, // Brooklyn
    status: 'available',
  },
  {
    id: uuidv4(),
    name: 'Emily Thompson',
    currentLocation: { lat: 40.8448, lng: -73.8648 }, // Bronx
    status: 'available',
  },
  {
    id: uuidv4(),
    name: 'James Wilson',
    currentLocation: { lat: 40.6413, lng: -74.0781 }, // Staten Island
    status: 'available',
  },
  {
    id: uuidv4(),
    name: 'Aisha Patel',
    currentLocation: { lat: 40.7505, lng: -73.9934 }, // Midtown West
    status: 'available',
  },
  {
    id: uuidv4(),
    name: 'Carlos Rivera',
    currentLocation: { lat: 40.8116, lng: -73.9465 }, // Harlem
    status: 'available',
  },
];

export default mockVolunteers;
