import type { TransitionEasing, TransitionType } from '../types';

export const TRANSITION_OPTIONS: { id: TransitionType; label: string }[] = [
  { id: 'cut', label: 'Cut' },
  { id: 'fade', label: 'Fade' },
  { id: 'zoom', label: 'Zoom In' },
  { id: 'zoom-out', label: 'Zoom Out' },
  { id: 'push', label: 'Push Up' },
  { id: 'push-down', label: 'Push Down' },
  { id: 'slide-left', label: 'Slide Left' },
  { id: 'slide-right', label: 'Slide Right' },
  { id: 'wipe-right', label: 'Wipe →' },
  { id: 'wipe-left', label: 'Wipe ←' },
  { id: 'iris', label: 'Iris' },
  { id: 'flip', label: 'Flip' },
  { id: 'blur', label: 'Blur' },
];

export const EASING_CSS: Record<TransitionEasing, string> = {
  smooth: 'cubic-bezier(0.22, 1, 0.36, 1)',
  'ease-out': 'cubic-bezier(0.16, 1, 0.3, 1)',
  spring: 'cubic-bezier(0.28, 1.25, 0.5, 1)',
  linear: 'linear',
};

export const EASING_OPTIONS: { id: TransitionEasing; label: string }[] = [
  { id: 'smooth', label: 'Silky' },
  { id: 'ease-out', label: 'Gentle' },
  { id: 'spring', label: 'Soft Bounce' },
  { id: 'linear', label: 'Even' },
];

export function getTransitionClass(transition: TransitionType): string {
  switch (transition) {
    case 'cut':
      return '';
    case 'zoom':
      return 'sd-trans-zoom';
    case 'zoom-out':
      return 'sd-trans-zoom-out';
    case 'push':
      return 'sd-trans-push';
    case 'push-down':
      return 'sd-trans-push-down';
    case 'slide-left':
      return 'sd-trans-slide-left';
    case 'slide-right':
      return 'sd-trans-slide-right';
    case 'wipe-right':
      return 'sd-trans-wipe-right';
    case 'wipe-left':
      return 'sd-trans-wipe-left';
    case 'iris':
      return 'sd-trans-iris';
    case 'flip':
      return 'sd-trans-flip';
    case 'blur':
      return 'sd-trans-blur';
    case 'fade':
    default:
      return 'sd-trans-fade';
  }
}

export function getExitTransitionClass(transition: TransitionType): string {
  switch (transition) {
    case 'cut':
      return '';
    case 'zoom':
      return 'sd-exit-zoom';
    case 'zoom-out':
      return 'sd-exit-zoom-out';
    case 'push':
      return 'sd-exit-push';
    case 'push-down':
      return 'sd-exit-push-down';
    case 'slide-left':
      return 'sd-exit-slide-left';
    case 'slide-right':
      return 'sd-exit-slide-right';
    case 'flip':
      return 'sd-exit-flip';
    case 'blur':
      return 'sd-exit-blur';
    case 'wipe-right':
    case 'wipe-left':
    case 'iris':
    case 'fade':
    default:
      return 'sd-exit-fade';
  }
}
