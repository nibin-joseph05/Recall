import { useState, useEffect } from 'react';
import { checkMicrophonePermission } from '../../services/tauriService';
import { PermissionStatus } from '../../types';

interface SystemCheckProps {
  onComplete: () => void;
}

interface CheckState {
  status: 'pending' | 'checking' | 'success' | 'error';
  message: string;
}

export function SystemCheck({ onComplete }: SystemCheckProps) {
  const [network, setNetwork] = useState<CheckState>({ status: 'pending', message: 'Checking internet connection...' });
  const [mic, setMic] = useState<CheckState>({ status: 'pending', message: 'Verifying microphone access...' });
  const [api, setApi] = useState<CheckState>({ status: 'pending', message: 'Validating API configuration...' });
  const [allGood, setAllGood] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const runChecks = async () => {
      setNetwork({ status: 'checking', message: 'Checking internet connection...' });
      await new Promise(r => setTimeout(r, 600));
      if (navigator.onLine) {
        if (isMounted) setNetwork({ status: 'success', message: 'Internet connected' });
      } else {
        if (isMounted) setNetwork({ status: 'error', message: 'No internet connection' });
        return;
      }

      setMic({ status: 'checking', message: 'Verifying microphone access...' });
      await new Promise(r => setTimeout(r, 600));
      const micStatus = await checkMicrophonePermission();
      if (micStatus === PermissionStatus.Granted) {
        if (isMounted) setMic({ status: 'success', message: 'Microphone access verified' });
      } else {
        if (isMounted) setMic({ status: 'error', message: 'Microphone permission missing' });
        return;
      }

      setApi({ status: 'checking', message: 'Validating API configuration...' });
      await new Promise(r => setTimeout(r, 600));
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (apiKey && apiKey.length > 10) {
        if (isMounted) setApi({ status: 'success', message: 'API configuration valid' });
      } else {
        if (isMounted) setApi({ status: 'error', message: 'Missing or invalid API key' });
        return;
      }

      if (isMounted) {
        setAllGood(true);
        setTimeout(() => {
          if (isMounted) onComplete();
        }, 800);
      }
    };

    runChecks();

    return () => {
      isMounted = false;
    };
  }, [onComplete]);

  const CheckRow = ({ state, label }: { state: CheckState, label: string }) => {
    let icon = <span style={{ opacity: 0.5 }}>—</span>;
    let color = 'var(--color-text-secondary)';
    
    if (state.status === 'checking') {
      icon = <span style={{ animation: 'pulse-dot 1s infinite' }}>●</span>;
      color = 'var(--color-accent)';
    } else if (state.status === 'success') {
      icon = <span>✓</span>;
      color = 'var(--color-success)';
    } else if (state.status === 'error') {
      icon = <span>×</span>;
      color = 'var(--color-error)';
    }

    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', padding: 'var(--space-2) 0' }}>
        <div style={{ width: '20px', textAlign: 'center', fontSize: '18px', color }}>{icon}</div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, color: 'var(--color-text-primary)' }}>{label}</div>
          <div style={{ fontSize: 'var(--font-size-xs)', color: state.status === 'error' ? 'var(--color-error)' : 'var(--color-text-secondary)' }}>
            {state.message}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, hsl(220,20%,6%) 0%, hsl(240,18%,10%) 100%)',
        padding: 'var(--space-6)',
      }}
    >
      <div
        className="glass"
        style={{
          width: '100%',
          maxWidth: '320px',
          borderRadius: 'var(--radius-xl)',
          padding: 'var(--space-6)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-4)',
          boxShadow: 'var(--shadow-lg)',
          animation: 'fadeIn 300ms ease both',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-2)' }}>
          <h2 style={{ fontSize: 'var(--font-size-md)', fontWeight: 600, margin: 0 }}>System Check</h2>
          <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
            Preparing your meeting environment...
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <CheckRow state={network} label="Network" />
          <CheckRow state={mic} label="Microphone" />
          <CheckRow state={api} label="API Config" />
        </div>

        {allGood && (
          <div style={{ textAlign: 'center', marginTop: 'var(--space-2)', color: 'var(--color-success)', fontSize: 'var(--font-size-sm)', animation: 'fadeIn 300ms ease both' }}>
            All systems go!
          </div>
        )}

        {(network.status === 'error' || mic.status === 'error' || api.status === 'error') && (
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: 'var(--space-2) var(--space-4)',
              borderRadius: 'var(--radius-md)',
              border: 'none',
              background: 'var(--color-error)',
              color: '#fff',
              fontFamily: 'var(--font-sans)',
              fontSize: 'var(--font-size-sm)',
              fontWeight: 600,
              cursor: 'pointer',
              marginTop: 'var(--space-4)',
            }}
          >
            Retry Checks
          </button>
        )}
      </div>
    </div>
  );
}
