'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Booking, Package, fetchPackage } from '@/lib/api';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export default function BookingResultPage() {
  const params = useParams();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [pkg, setPkg] = useState<Package | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadBooking();
  }, [params.id]);

  async function loadBooking() {
    try {
      const res = await fetch(`${API_URL}/api/bookings/${params.id}`);
      if (!res.ok) {
        setError('Booking not found');
        return;
      }
      const data = await res.json();
      setBooking(data);

      if (data.package_id) {
        const packageData = await fetchPackage(data.package_id);
        setPkg(packageData);
      }
    } catch (err) {
      setError('Failed to load booking details.');
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div className="skeleton" style={{ height: '2rem', width: '60%', margin: '0 auto 1rem' }} />
        <div className="skeleton" style={{ height: '15rem' }} />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div style={{ maxWidth: '600px', margin: '2rem auto', textAlign: 'center' }}>
        <div className="card">
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>❌</div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Booking Not Found</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{error}</p>
          <Link href="/" className="btn btn-primary">
            Browse Packages
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '600px', margin: '2rem auto' }}>
      <div className="card" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>✅</div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>Booking Confirmed!</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
          Your travel package has been successfully booked.
        </p>

        <div style={{ textAlign: 'left', padding: '1.5rem', background: '#f8fafc', borderRadius: 'var(--radius)', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Booking Code</span>
            <span style={{ fontWeight: 700, fontFamily: 'monospace', fontSize: '1.125rem' }}>{booking.code}</span>
          </div>

          {pkg && (
            <div style={{ marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
              <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{pkg.name}</p>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                {new Date(pkg.start_date).toLocaleDateString()} - {new Date(pkg.end_date).toLocaleDateString()} • {pkg.duration_days} days
              </p>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Passenger</p>
              <p style={{ fontWeight: 500 }}>{booking.passenger_name}</p>
            </div>
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Email</p>
              <p style={{ fontWeight: 500 }}>{booking.passenger_email}</p>
            </div>
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Passengers</p>
              <p style={{ fontWeight: 500 }}>{booking.passengers}</p>
            </div>
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Status</p>
              <p style={{ fontWeight: 500 }}>
                <span className="badge badge-success">{booking.status}</span>
              </p>
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '2px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.25rem', fontWeight: 700 }}>
              <span>Total Paid</span>
              <span style={{ color: 'var(--primary)' }}>${booking.total_price.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <Link href="/" className="btn btn-secondary">
            Browse More Packages
          </Link>
        </div>
      </div>
    </div>
  );
}
