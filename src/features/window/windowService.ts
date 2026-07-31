import * as tauriService from '../../services/tauriService';

export async function setAlwaysOnTop(value: boolean): Promise<void> {
  return tauriService.setAlwaysOnTop(value);
}

export async function setOpacity(value: number): Promise<void> {
  return tauriService.setWindowOpacity(value);
}

export async function toggleVisibility(): Promise<void> {
  return tauriService.toggleWindowVisibility();
}

export async function setClickThrough(value: boolean): Promise<void> {
  return tauriService.setClickThrough(value);
}

export async function minimize(): Promise<void> {
  return tauriService.minimizeWindow();
}

export async function close(): Promise<void> {
  return tauriService.closeWindow();
}

export async function startDrag(): Promise<void> {
  return tauriService.startDrag();
}
