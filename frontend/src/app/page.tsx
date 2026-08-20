'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchPackages, Package, PackagesResponse } from '@/lib/api';

function PackageCard({ pkg }: { pkg: Package }) {
  const availabilityStatus = () => {
    if (pkg.availability === 0) return { text: 'Sold Out', class: 'badge-error' };
    if (pkg.availability <= 5) return { text: `Only ${pkg.availability} left`, class: 'badge-warning' };
    return { text: `${pkg.availability} available`, class: 'badge-success' };
  };

  const status = availabilityStatus();
  const totalPrice = pkg.items.reduce((sum, item) => sum + item.price * item.quantity, 0) + pkg.base_price;

  return (
    <Link href={`/packages/${pkg.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
      <div className="card" style={{ cursor: 'pointer' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 600 }}>{pkg.name}</h3>
          <span className={`badge ${status.class}`}>{status.text}</span>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1rem' }}>
          {pkg.description}
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', fontSize: '0.875rem' }}>
          <div>
            <span style={{ color: 'var(--text-secondary)' }}>Duration</span>
            <p style={{ fontWeight: 500 }}>{pkg.duration_days} days</p>
          </div>
          <div>
            <span style={{ color: 'var(--text-secondary)' }}>Dates</span>
            <p style={{ fontWeight: 500 }}>
              {new Date(pkg.start_date).toLocaleDateString()} - {new Date(pkg.end_date).toLocaleDateString()}
            </p>
          </div>
          <div>
            <span style={{ color: 'var(--text-secondary)' }}>Price</span>
            <p style={{ fontWeight: 500, color: 'var(--primary)' }}>${totalPrice.toFixed(2)}</p>
          </div>
        </div>
        {pkg.flights.length > 0 && (
          <div style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            {pkg.flights[0].origin} → {pkg.flights[0].destination} • {pkg.flights[0].airline}
          </div>
        )}
      </div>
    </Link>
  );
}

function SkeletonCard() {
  return (
    <div className="card">
      <div className="skeleton" style={{ height: '1.5rem', width: '60%', marginBottom: '0.5rem' }} />
      <div className="skeleton" style={{ height: '1rem', width: '100%', marginBottom: '1rem' }} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
        <div className="skeleton" style={{ height: '2.5rem' }} />
        <div className="skeleton" style={{ height: '2.5rem' }} />
        <div className="skeleton" style={{ height: '2.5rem' }} />
      </div>
    </div>
  );
}

export default function HomePage() {
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cachedAt, setCachedAt] = useState<string | null>(null);
  const [isCached, setIsCached] = useState(false);

  useEffect(() => {
    loadPackages();
  }, []);

  async function loadPackages() {
    try {
      setLoading(true);
      const result: PackagesResponse = await fetchPackages();
      setPackages(result.data);
      setCachedAt(result.cachedAt || null);
      setIsCached(result.cached);
    } catch (err) {
      setError('Failed to load packages. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Available Packages</h2>
          {cachedAt && (
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              {isCached ? '📦 From cache' : '🔄 Fresh data'} • Last updated: {new Date(cachedAt).toLocaleTimeString()}
            </p>
          )}
        </div>
        <button onClick={loadPackages} className="btn btn-secondary" disabled={loading}>
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div style={{ padding: '1rem', background: '#fee2e2', borderRadius: 'var(--radius)', marginBottom: '1rem', color: '#991b1b' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : packages.length === 0 ? (
        <div className="empty-state">
          <h2>No packages available</h2>
          <p>Check back later for new travel packages.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {packages.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} />
          ))}
        </div>
      )}
    </div>
  );
}
