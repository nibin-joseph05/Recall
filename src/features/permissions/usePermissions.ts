import { useCallback, useEffect, useState } from 'react';
import { PermissionStatus } from '../../types';
import type { AppPermissions } from '../../types';
import {
  checkAllPermissions,
  requestMicrophonePermission,
  isOnboardingComplete,
  markOnboardingComplete,
  allPermissionsGranted,
} from './permissionsService';

interface UsePermissionsReturn {
  permissions: AppPermissions;
  isOnboardingComplete: boolean;
  isChecking: boolean;
  requestAll: () => Promise<void>;
  completeOnboarding: () => void;
}

const defaultPermissions: AppPermissions = {
  microphone: PermissionStatus.Unknown,
};

export function usePermissions(): UsePermissionsReturn {
  const [permissions, setPermissions] = useState<AppPermissions>(defaultPermissions);
  const [onboardingDone, setOnboardingDone] = useState(isOnboardingComplete);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    setIsChecking(true);
    checkAllPermissions()
      .then(setPermissions)
      .finally(() => setIsChecking(false));
  }, []);

  const requestAll = useCallback(async () => {
    setIsChecking(true);
    try {
      const mic = await requestMicrophonePermission();
      const updated = { microphone: mic };
      setPermissions(updated);

      if (allPermissionsGranted(updated)) {
        markOnboardingComplete();
        setOnboardingDone(true);
      }
    } finally {
      setIsChecking(false);
    }
  }, []);

  const completeOnboarding = useCallback(() => {
    markOnboardingComplete();
    setOnboardingDone(true);
  }, []);

  return {
    permissions,
    isOnboardingComplete: onboardingDone,
    isChecking,
    requestAll,
    completeOnboarding,
  };
}
