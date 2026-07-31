export interface OverlayPosition {
  x: number;
  y: number;
}

export interface WindowState {
  isVisible: boolean;
  isAlwaysOnTop: boolean;
  isClickThrough: boolean;
  opacity: number;
  position: OverlayPosition;
}
