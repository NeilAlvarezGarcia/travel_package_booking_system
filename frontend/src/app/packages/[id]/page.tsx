'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { fetchPackage, Package, createBooking } from '@/lib/api';
import Link from 'next/link';

function FlightCard({ flight }: { flight: Package['flights'][0] }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 sm:p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold">{flight.airline}</p>
          <p className="text-xs text-slate-500">{flight.flight_number}</p>
        </div>
        <div className="sm:text-right">
          <p className="text-sm">{flight.origin} → {flight.destination}</p>
          <p className="text-xs text-slate-500">
            {new Date(flight.departure).toLocaleString()} - {new Date(flight.arrival).toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
}

function ItemRow({ item }: { item: Package['items'][0] }) {
  const typeIcons: Record<string, string> = {
    hotel: '🏨',
    flight: '✈️',
    transfer: '🚐',
    excursion: '🎯',
    meal: '🍽️',
    insurance: '🛡️',
  };

  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-200 py-3 last:border-b-0">
      <div className="flex min-w-0 items-center gap-2">
        <span aria-hidden>{typeIcons[item.type] || '📋'}</span>
        <div className="min-w-0">
          <p className="truncate font-medium">{item.name}</p>
          <p className="line-clamp-2 text-xs text-slate-500">{item.description}</p>
        </div>
      </div>
      <p className="shrink-0 font-medium">${(item.price * item.quantity).toFixed(2)}</p>
    </div>
  );
}

export default function PackageDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [pkg, setPkg] = useState<Package | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [passengers, setPassengers] = useState(1);
  const [passengerName, setPassengerName] = useState('');
  const [passengerEmail, setPassengerEmail] = useState('');
  const [booking, setBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  useEffect(() => {
    loadPackage();
  }, [params.id]);

  async function loadPackage() {
    try {
      setLoading(true);
      const data = await fetchPackage(params.id as string);
      setPkg(data);
    } catch (err) {
      setError('Failed to load package details.');
    } finally {
      setLoading(false);
    }
  }

  async function handleBooking() {
    if (!pkg) return;
    if (!passengerName.trim() || !passengerEmail.trim()) {
      setBookingError('Please enter passenger name and email.');
      return;
    }

    try {
      setBooking(true);
      setBookingError(null);
      const result = await createBooking({
        packageId: pkg.id,
        passengers,
        passengerName,
        passengerEmail,
      });

      if (result.error) {
        setBookingError(result.error);
        return;
      }

      if (result.booking) {
        router.push(`/bookings/${result.booking.id}`);
      }
    } catch (err) {
      setBookingError('An unexpected error occurred. Please try again.');
    } finally {
      setBooking(false);
    }
  }

  if (loading) {
    return (
      <div>
        <div className="mb-4 h-8 w-1/2 animate-pulse rounded-lg bg-slate-200" />
        <div className="mb-4 h-40 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-60 animate-pulse rounded-lg bg-slate-200" />
      </div>
    );
  }

  if (error || !pkg) {
    return (
      <div className="rounded-lg bg-red-100 p-6 text-center sm:p-8">
        <p className="text-red-800">{error || 'Package not found'}</p>
        <Link href="/" className="btn-secondary mt-4 no-underline">
          Back to Packages
        </Link>
      </div>
    );
  }

  const totalPrice = pkg.items.reduce((sum, item) => sum + item.price * item.quantity, 0) + pkg.base_price;
  const bookingTotal = totalPrice * passengers;

  const stats = [
    { label: 'Duration', value: `${pkg.duration_days} days` },
    { label: 'Start', value: new Date(pkg.start_date).toLocaleDateString() },
    { label: 'End', value: new Date(pkg.end_date).toLocaleDateString() },
  ];

  return (
    <div>
      <Link href="/" className="mb-4 inline-block text-sm text-primary no-underline hover:text-primary-hover">
        ← Back to Packages
      </Link>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div>
          <h2 className="mb-2 text-2xl font-bold sm:text-3xl">{pkg.name}</h2>
          <p className="mb-6 text-slate-500">{pkg.description}</p>

          <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {stats.map((stat) => (
              <div key={stat.label} className="card p-3 text-center sm:p-4">
                <p className="text-xs text-slate-500">{stat.label}</p>
                <p className="text-lg font-bold sm:text-xl">{stat.value}</p>
              </div>
            ))}
            <div className="card p-3 text-center sm:p-4">
              <p className="text-xs text-slate-500">Availability</p>
              <p className="text-lg font-bold sm:text-xl">
                {pkg.availability === 0 ? (
                  <span className="text-red-500">Sold Out</span>
                ) : (
                  <span className={pkg.availability <= 5 ? 'text-amber-500' : 'text-green-500'}>
                    {pkg.availability} / {pkg.total_seats}
                  </span>
                )}
              </p>
            </div>
          </div>

          {pkg.flights.length > 0 && (
            <div className="mb-8">
              <h3 className="mb-3 text-base font-semibold sm:text-lg">Flights</h3>
              <div className="grid gap-2">
                {pkg.flights.map((flight) => (
                  <FlightCard key={flight.id} flight={flight} />
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 className="mb-3 text-base font-semibold sm:text-lg">Included Items</h3>
            <div className="card">
              {pkg.items.map((item) => (
                <ItemRow key={item.id} item={item} />
              ))}
              <div className="mt-4 flex items-center justify-between border-t-2 border-slate-200 pt-4">
                <span className="font-semibold">Package Total</span>
                <span className="text-lg font-bold text-primary">${totalPrice.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="self-start lg:sticky lg:top-24">
          <div className="card">
            <h3 className="mb-4 text-base font-semibold sm:text-lg">Book This Package</h3>

            <div className="mb-4">
              <label className="form-label">Passengers</label>
              <div className="flex items-center gap-4">
                <button
                  className="btn-secondary px-4 py-2"
                  onClick={() => setPassengers(Math.max(1, passengers - 1))}
                  disabled={passengers <= 1}
                >
                  −
                </button>
                <span className="min-w-8 text-center text-xl font-bold">{passengers}</span>
                <button
                  className="btn-secondary px-4 py-2"
                  onClick={() => setPassengers(Math.min(pkg.availability, passengers + 1))}
                  disabled={passengers >= pkg.availability}
                >
                  +
                </button>
              </div>
              {pkg.availability <= 5 && pkg.availability > 0 && (
                <p className="mt-1 text-xs text-amber-500">Only {pkg.availability} seats left!</p>
              )}
            </div>

            <div className="mb-4">
              <label className="form-label">Passenger Name</label>
              <input
                type="text"
                className="input"
                value={passengerName}
                onChange={(e) => setPassengerName(e.target.value)}
                placeholder="John Doe"
              />
            </div>

            <div className="mb-4">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="input"
                value={passengerEmail}
                onChange={(e) => setPassengerEmail(e.target.value)}
                placeholder="john@example.com"
              />
            </div>

            <div className="mb-4 rounded-lg bg-slate-50 p-4">
              <div className="mb-2 flex items-center justify-between">
                <span>Package price</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
              <div className="mb-2 flex items-center justify-between">
                <span>Passengers</span>
                <span>× {passengers}</span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200 pt-2 text-lg font-bold">
                <span>Total</span>
                <span className="text-primary">${bookingTotal.toFixed(2)}</span>
              </div>
            </div>

            {bookingError && (
              <div className="mb-4 rounded-lg bg-red-100 p-3 text-sm text-red-800">{bookingError}</div>
            )}

            <button
              className="btn-primary w-full"
              onClick={handleBooking}
              disabled={booking || pkg.availability === 0}
            >
              {booking ? 'Processing...' : pkg.availability === 0 ? 'Sold Out' : 'Book Now'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
