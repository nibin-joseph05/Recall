import { PermissionStatus } from '../../types';
import type { AppPermissions } from '../../types';
import * as tauriService from '../../services/tauriService';
import { get as storageGet, set as storageSet, STORAGE_KEYS } from '../../services/storageService';

export async function checkAllPermissions(): Promise<AppPermissions> {
  const microphone = await tauriService.checkMicrophonePermission();
  return { microphone };
}

export async function requestMicrophonePermission(): Promise<PermissionStatus> {
  return tauriService.requestMicrophonePermission();
}

export function isOnboardingComplete(): boolean {
  return storageGet<boolean>(STORAGE_KEYS.ONBOARDING_COMPLETE) ?? false;
}

export function markOnboardingComplete(): void {
  storageSet(STORAGE_KEYS.ONBOARDING_COMPLETE, true);
}

export function allPermissionsGranted(permissions: AppPermissions): boolean {
  return permissions.microphone === PermissionStatus.Granted;
}
