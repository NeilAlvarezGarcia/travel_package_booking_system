const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface PackageFlight {
  id: string;
  origin: string;
  destination: string;
  departure: string;
  arrival: string;
  airline: string;
  flight_number: string;
  order: number;
  direction: string;
}

export interface PackageItem {
  id: string;
  name: string;
  description: string;
  type: string;
  price: number;
  quantity: number;
}

export interface Package {
  id: string;
  name: string;
  description: string;
  base_price: number;
  availability: number;
  total_seats: number;
  start_date: string;
  end_date: string;
  duration_days: number;
  status: string;
  flights: PackageFlight[];
  items: PackageItem[];
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: string;
  code: string;
  passengers: number;
  total_price: number;
  status: string;
  package_id: string;
  passenger_name: string;
  passenger_email: string;
  created_at: string;
}

export interface PackagesResponse {
  data: Package[];
  cached: boolean;
  cachedAt?: string;
}

export async function fetchPackages(): Promise<PackagesResponse> {
  const res = await fetch(`${API_URL}/api/packages`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Failed to fetch packages');
  return res.json();
}

export async function fetchPackage(id: string): Promise<Package> {
  const res = await fetch(`${API_URL}/api/packages/${id}`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Failed to fetch package');
  return res.json();
}

export async function createBooking(data: {
  packageId: string;
  passengers: number;
  passengerName: string;
  passengerEmail: string;
}): Promise<{ booking?: Booking; error?: string; currentAvailability?: number }> {
  const res = await fetch(`${API_URL}/api/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  const result = await res.json();

  if (!res.ok) {
    return {
      error: result.error || 'Booking failed',
      currentAvailability: result.currentAvailability,
    };
  }

  return { booking: result };
}
