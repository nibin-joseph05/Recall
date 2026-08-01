import { invoke } from '@tauri-apps/api/core';
import { getCurrentWindow } from '@tauri-apps/api/window';
import type { PermissionStatus } from '../types';

export async function startCapture(source: string): Promise<void> {
  return invoke<void>('start_capture', { source });
}

export async function stopCapture(): Promise<void> {
  return invoke<void>('stop_capture');
}

export async function checkMicrophonePermission(): Promise<PermissionStatus> {
  return invoke<PermissionStatus>('check_microphone_permission');
}

export async function requestMicrophonePermission(): Promise<PermissionStatus> {
  return invoke<PermissionStatus>('request_microphone_permission');
}

export async function setAlwaysOnTop(value: boolean): Promise<void> {
  return invoke<void>('set_always_on_top', { value });
}

export async function setWindowOpacity(value: number): Promise<void> {
  return invoke<void>('set_window_opacity', { value });
}

export async function toggleWindowVisibility(): Promise<void> {
  return invoke<void>('toggle_window_visibility');
}

export async function setClickThrough(value: boolean): Promise<void> {
  return invoke<void>('set_click_through', { value });
}

export async function getAppVersion(): Promise<string> {
  return invoke<string>('get_app_version');
}

export async function minimizeWindow(): Promise<void> {
  const window = getCurrentWindow();
  await window.minimize();
}

export async function closeWindow(): Promise<void> {
  const window = getCurrentWindow();
  await window.close();
}

export async function startDrag(): Promise<void> {
  const window = getCurrentWindow();
  await window.startDragging();
}
