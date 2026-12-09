'use client';

import { useEffect, useState } from 'react';
import { MapPin, CheckCircle2, AlertCircle } from 'lucide-react';

const PINCODE_STORAGE_KEY = 'fibervita_pincode';

export default function PincodeChecker({ qty = 1, compact = false }) {
  const [pincode, setPincode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const runCheck = async (targetPin) => {
    const cleanPin = String(targetPin || '').replace(/\D/g, '').slice(0, 6);
    if (!/^[1-9]\d{5}$/.test(cleanPin)) {
      setResult(null);
      setError('Enter a valid 6-digit Indian pincode.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await fetch(
        `/api/shipping/serviceability?pincode=${encodeURIComponent(cleanPin)}&qty=${encodeURIComponent(qty)}`
      );
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setResult(null);
        setError(data.error || 'Could not check delivery for this pincode.');
        return;
      }
      setResult(data);
      try {
        localStorage.setItem(PINCODE_STORAGE_KEY, cleanPin);
      } catch {
        // Ignore storage errors
      }
    } catch {
      setError('Network error checking pincode. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem(PINCODE_STORAGE_KEY);
      if (saved && /^[1-9]\d{5}$/.test(saved)) {
        setPincode(saved);
        runCheck(saved);
      }
    } catch {
      // Ignore storage errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    runCheck(pincode);
  };

  return (
    <div
      style={{
        marginBottom: compact ? '10px' : '18px',
        padding: compact ? '8px 10px' : '12px 14px',
        background: '#FAF7F2',
        border: '2.5px solid #171717',
        boxShadow: compact ? '2px 2px 0px #2D114D' : '3px 3px 0px #2D114D',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: compact ? '0.72rem' : '0.78rem',
          fontWeight: 900,
          color: '#2D114D',
          letterSpacing: '0.03em',
          marginBottom: '6px',
        }}
      >
        <MapPin size={14} strokeWidth={2.4} aria-hidden="true" />
        <span>CHECK DELIVERY BY PINCODE</span>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '8px', alignItems: 'stretch' }}>
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          aria-label="Enter 6-digit delivery pincode"
          placeholder="Enter 6-digit pincode (e.g. 380015)"
          value={pincode}
          onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          style={{
            flex: 1,
            minWidth: 0,
            padding: compact ? '6px 9px' : '8px 11px',
            border: '2px solid #171717',
            background: '#FFFFFF',
            fontSize: compact ? '0.8rem' : '0.86rem',
            fontWeight: 700,
            color: '#171717',
            outline: 'none',
          }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{
            padding: compact ? '6px 12px' : '8px 16px',
            background: '#FFA107',
            color: '#171717',
            border: '2px solid #171717',
            boxShadow: '2px 2px 0px #171717',
            fontSize: compact ? '0.75rem' : '0.8rem',
            fontWeight: 900,
            cursor: loading ? 'wait' : 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          {loading ? 'CHECKING…' : 'CHECK'}
        </button>
      </form>

      {error && (
        <div
          style={{
            marginTop: '6px',
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            fontSize: '0.75rem',
            fontWeight: 700,
            color: '#DC2626',
          }}
        >
          <AlertCircle size={14} />
          <span>{error}</span>
        </div>
      )}

      {result && !error && (
        <div
          style={{
            marginTop: '7px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: compact ? '0.74rem' : '0.78rem',
            fontWeight: 800,
            color: result.serviceable ? '#065F46' : '#B45309',
          }}
        >
          {result.serviceable ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
          <span>{result.message}</span>
        </div>
      )}
    </div>
  );
}

