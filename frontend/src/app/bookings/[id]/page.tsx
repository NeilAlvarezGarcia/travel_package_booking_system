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
      <div className="mx-auto w-full max-w-2xl">
        <div className="mx-auto mb-4 h-8 w-3/5 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-60 animate-pulse rounded-lg bg-slate-200" />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="mx-auto w-full max-w-2xl py-8">
        <div className="card text-center">
          <div className="mb-4 text-6xl" aria-hidden>❌</div>
          <h2 className="mb-2 text-xl font-bold sm:text-2xl">Booking Not Found</h2>
          <p className="mb-6 text-slate-500">{error}</p>
          <Link href="/" className="btn-primary no-underline">
            Browse Packages
          </Link>
        </div>
      </div>
    );
  }

  const details = [
    { label: 'Passenger', value: booking.passenger_name },
    { label: 'Email', value: booking.passenger_email },
    { label: 'Passengers', value: String(booking.passengers) },
  ];

  return (
    <div className="mx-auto w-full max-w-2xl py-4 sm:py-8">
      <div className="card text-center">
        <div className="mb-4 text-6xl" aria-hidden>✅</div>
        <h2 className="mb-2 text-xl font-bold sm:text-2xl">Booking Confirmed!</h2>
        <p className="mb-6 text-slate-500">Your travel package has been successfully booked.</p>

        <div className="mb-6 rounded-lg bg-slate-50 p-4 text-left sm:p-6">
          <div className="mb-4 flex flex-col gap-1 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-slate-500">Booking Code</span>
            <span className="font-mono text-base font-bold sm:text-lg">{booking.code}</span>
          </div>

          {pkg && (
            <div className="mb-4 border-b border-slate-200 pb-4">
              <p className="mb-1 font-semibold break-words">{pkg.name}</p>
              <p className="text-sm text-slate-500">
                {new Date(pkg.start_date).toLocaleDateString()} - {new Date(pkg.end_date).toLocaleDateString()} • {pkg.duration_days} days
              </p>
            </div>
          )}

          <dl className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
            {details.map((detail) => (
              <div key={detail.label} className="min-w-0">
                <dt className="text-xs text-slate-500">{detail.label}</dt>
                <dd className="truncate font-medium">{detail.value}</dd>
              </div>
            ))}
            <div>
              <dt className="text-xs text-slate-500">Status</dt>
              <dd className="mt-0.5">
                <span className="badge badge-success">{booking.status}</span>
              </dd>
            </div>
          </dl>

          <div className="mt-6 border-t-2 border-slate-200 pt-4">
            <div className="flex items-center justify-between text-xl font-bold sm:text-2xl">
              <span>Total Paid</span>
              <span className="text-primary">${booking.total_price.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-secondary no-underline">
            Browse More Packages
          </Link>
        </div>
      </div>
    </div>
  );
}
