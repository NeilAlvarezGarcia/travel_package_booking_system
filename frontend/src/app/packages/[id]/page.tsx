'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { fetchPackage, Package, createBooking } from '@/lib/api';
import Link from 'next/link';

function FlightCard({ flight }: { flight: Package['flights'][0] }) {
  return (
    <div style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <p style={{ fontWeight: 600 }}>{flight.airline}</p>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{flight.flight_number}</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ fontSize: '0.875rem' }}>{flight.origin} → {flight.destination}</p>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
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
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span>{typeIcons[item.type] || '📋'}</span>
        <div>
          <p style={{ fontWeight: 500 }}>{item.name}</p>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{item.description}</p>
        </div>
      </div>
      <p style={{ fontWeight: 500 }}>${(item.price * item.quantity).toFixed(2)}</p>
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
        <div className="skeleton" style={{ height: '2rem', width: '50%', marginBottom: '1rem' }} />
        <div className="skeleton" style={{ height: '10rem', marginBottom: '1rem' }} />
        <div className="skeleton" style={{ height: '15rem' }} />
      </div>
    );
  }

  if (error || !pkg) {
    return (
      <div>
        <div style={{ padding: '2rem', background: '#fee2e2', borderRadius: 'var(--radius)', textAlign: 'center' }}>
          <p style={{ color: '#991b1b' }}>{error || 'Package not found'}</p>
          <Link href="/" className="btn btn-secondary" style={{ marginTop: '1rem' }}>
            Back to Packages
          </Link>
        </div>
      </div>
    );
  }

  const totalPrice = pkg.items.reduce((sum, item) => sum + item.price * item.quantity, 0) + pkg.base_price;
  const bookingTotal = totalPrice * passengers;

  return (
    <div>
      <Link href="/" style={{ color: 'var(--primary)', textDecoration: 'none', fontSize: '0.875rem', display: 'inline-block', marginBottom: '1rem' }}>
        ← Back to Packages
      </Link>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.5rem' }}>{pkg.name}</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{pkg.description}</p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
            <div className="card" style={{ textAlign: 'center' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Duration</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 700 }}>{pkg.duration_days} days</p>
            </div>
            <div className="card" style={{ textAlign: 'center' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Start</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 700 }}>{new Date(pkg.start_date).toLocaleDateString()}</p>
            </div>
            <div className="card" style={{ textAlign: 'center' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>End</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 700 }}>{new Date(pkg.end_date).toLocaleDateString()}</p>
            </div>
            <div className="card" style={{ textAlign: 'center' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Availability</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                {pkg.availability === 0 ? (
                  <span style={{ color: 'var(--error)' }}>Sold Out</span>
                ) : (
                  <span style={{ color: pkg.availability <= 5 ? 'var(--warning)' : 'var(--success)' }}>
                    {pkg.availability} / {pkg.total_seats}
                  </span>
                )}
              </p>
            </div>
          </div>

          {pkg.flights.length > 0 && (
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>Flights</h3>
              <div style={{ display: 'grid', gap: '0.5rem' }}>
                {pkg.flights.map((flight) => (
                  <FlightCard key={flight.id} flight={flight} />
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>Included Items</h3>
            <div className="card">
              {pkg.items.map((item) => (
                <ItemRow key={item.id} item={item} />
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', paddingTop: '1rem', borderTop: '2px solid var(--border)' }}>
                <span style={{ fontWeight: 600 }}>Package Total</span>
                <span style={{ fontWeight: 700, fontSize: '1.125rem', color: 'var(--primary)' }}>${totalPrice.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="card" style={{ position: 'sticky', top: '1rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>Book This Package</h3>

            <div className="form-group">
              <label>Passengers</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <button
                  className="btn btn-secondary"
                  onClick={() => setPassengers(Math.max(1, passengers - 1))}
                  disabled={passengers <= 1}
                  style={{ padding: '0.5rem 1rem' }}
                >
                  −
                </button>
                <span style={{ fontSize: '1.25rem', fontWeight: 700, minWidth: '2rem', textAlign: 'center' }}>{passengers}</span>
                <button
                  className="btn btn-secondary"
                  onClick={() => setPassengers(Math.min(pkg.availability, passengers + 1))}
                  disabled={passengers >= pkg.availability}
                  style={{ padding: '0.5rem 1rem' }}
                >
                  +
                </button>
              </div>
              {pkg.availability <= 5 && pkg.availability > 0 && (
                <p style={{ fontSize: '0.75rem', color: 'var(--warning)', marginTop: '0.25rem' }}>
                  Only {pkg.availability} seats left!
                </p>
              )}
            </div>

            <div className="form-group">
              <label>Passenger Name</label>
              <input
                type="text"
                value={passengerName}
                onChange={(e) => setPassengerName(e.target.value)}
                placeholder="John Doe"
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={passengerEmail}
                onChange={(e) => setPassengerEmail(e.target.value)}
                placeholder="john@example.com"
              />
            </div>

            <div style={{ marginBottom: '1rem', padding: '1rem', background: '#f8fafc', borderRadius: 'var(--radius)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span>Package price</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span>Passengers</span>
                <span>× {passengers}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.125rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
                <span>Total</span>
                <span style={{ color: 'var(--primary)' }}>${bookingTotal.toFixed(2)}</span>
              </div>
            </div>

            {bookingError && (
              <div style={{ padding: '0.75rem', background: '#fee2e2', borderRadius: 'var(--radius)', marginBottom: '1rem', color: '#991b1b', fontSize: '0.875rem' }}>
                {bookingError}
              </div>
            )}

            <button
              className="btn btn-primary"
              style={{ width: '100%' }}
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
