import {interpolate, spring} from 'remotion';
import {FPS} from '../theme';

export const pop = (frame: number, delay = 0, damping = 14) =>
  spring({frame: frame - delay, fps: FPS, config: {damping, mass: 0.7}});

export const fade = (frame: number, start: number, len = 12) =>
  interpolate(frame, [start, start + len], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

export const slideUp = (frame: number, delay = 0, dist = 60) => {
  const p = pop(frame, delay, 18);
  return {opacity: p, transform: `translateY(${(1 - p) * dist}px)`};
};
