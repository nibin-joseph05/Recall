import { useState } from 'react';
import { PermissionStatus } from '../../types';
import type { AppPermissions } from '../../types';
import { StatusIndicator } from '../../components/shared/StatusIndicator';

type Step = 'welcome' | 'microphone' | 'complete';

interface PermissionsOnboardingProps {
  permissions: AppPermissions;
  isChecking: boolean;
  onRequestAll: () => Promise<void>;
  onComplete: () => void;
}

export function PermissionsOnboarding({
  permissions,
  isChecking,
  onRequestAll,
  onComplete,
}: PermissionsOnboardingProps) {
  const [step, setStep] = useState<Step>('welcome');

  const handleGrantPermissions = async () => {
    await onRequestAll();
  };

  const micGranted = permissions.microphone === PermissionStatus.Granted;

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
          maxWidth: '360px',
          borderRadius: 'var(--radius-xl)',
          padding: 'var(--space-8)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-6)',
          boxShadow: 'var(--shadow-lg), var(--shadow-glow)',
          animation: 'fadeIn 400ms ease both',
        }}
      >
        {step === 'welcome' && (
          <>
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <div style={{ fontSize: '40px', lineHeight: 1 }}>🎙️</div>
              <h1 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                Welcome to Recall
              </h1>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                Your AI meeting companion. Recall listens to your meetings with your explicit permission and provides real-time insights.
              </p>
            </div>

            <button
              id="onboarding-get-started"
              onClick={() => setStep('microphone')}
              style={{
                padding: 'var(--space-3) var(--space-4)',
                borderRadius: 'var(--radius-md)',
                border: 'none',
                background: 'var(--color-accent)',
                color: '#fff',
                fontFamily: 'var(--font-sans)',
                fontSize: 'var(--font-size-base)',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'opacity var(--transition-fast), transform var(--transition-fast)',
                width: '100%',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.88')}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
            >
              Get Started →
            </button>
          </>
        )}

        {step === 'microphone' && (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <h2 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700 }}>Microphone Access</h2>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                Recall needs microphone access to capture meeting audio. Your audio is processed locally and never stored without your permission.
              </p>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-3)',
                  padding: 'var(--space-3)',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--color-bg-elevated)',
                  border: '1px solid var(--color-border-subtle)',
                }}
              >
                <span style={{ fontSize: '20px' }}>🎤</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 'var(--font-size-sm)', fontWeight: 500 }}>Microphone</div>
                  <div style={{ marginTop: '2px' }}>
                    <StatusIndicator
                      variant={micGranted ? 'active' : 'idle'}
                      label={micGranted ? 'Granted' : 'Required'}
                    />
                  </div>
                </div>
              </div>
            </div>

            <button
              id="onboarding-grant-microphone"
              onClick={handleGrantPermissions}
              disabled={isChecking}
              style={{
                padding: 'var(--space-3) var(--space-4)',
                borderRadius: 'var(--radius-md)',
                border: 'none',
                background: micGranted ? 'var(--color-success)' : 'var(--color-accent)',
                color: '#fff',
                fontFamily: 'var(--font-sans)',
                fontSize: 'var(--font-size-base)',
                fontWeight: 600,
                cursor: isChecking ? 'wait' : 'pointer',
                opacity: isChecking ? 0.7 : 1,
                transition: 'opacity var(--transition-fast)',
                width: '100%',
              }}
            >
              {isChecking ? 'Checking…' : micGranted ? '✓ Permission Granted' : 'Grant Microphone Access'}
            </button>

            {micGranted && (
              <button
                id="onboarding-continue"
                onClick={() => setStep('complete')}
                style={{
                  padding: 'var(--space-2) var(--space-4)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  background: 'transparent',
                  color: 'var(--color-text-secondary)',
                  fontFamily: 'var(--font-sans)',
                  fontSize: 'var(--font-size-sm)',
                  fontWeight: 500,
                  cursor: 'pointer',
                  width: '100%',
                }}
              >
                Continue →
              </button>
            )}
          </>
        )}

        {step === 'complete' && (
          <>
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <div style={{ fontSize: '40px', lineHeight: 1 }}>✅</div>
              <h2 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 700 }}>You're all set!</h2>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                Recall is ready. The overlay will appear over your meetings — you can always move or resize it.
              </p>
            </div>

            <button
              id="onboarding-launch"
              onClick={onComplete}
              style={{
                padding: 'var(--space-3) var(--space-4)',
                borderRadius: 'var(--radius-md)',
                border: 'none',
                background: 'var(--color-accent)',
                color: '#fff',
                fontFamily: 'var(--font-sans)',
                fontSize: 'var(--font-size-base)',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'opacity var(--transition-fast)',
                width: '100%',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.88')}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
            >
              Launch Recall
            </button>
          </>
        )}
      </div>
    </div>
  );
}
