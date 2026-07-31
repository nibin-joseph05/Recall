export enum PermissionStatus {
  Unknown = 'unknown',
  Granted = 'granted',
  Denied = 'denied',
  Restricted = 'restricted',
}

export interface AppPermissions {
  microphone: PermissionStatus;
}

export interface PermissionsState {
  permissions: AppPermissions;
  isOnboardingComplete: boolean;
  isChecking: boolean;
}
