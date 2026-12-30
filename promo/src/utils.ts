import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion'

export const SERIF = '"Songti SC", "STSong", serif'
export const SANS = '"PingFang SC", "Helvetica Neue", sans-serif'
export const INK = '#223834'
export const JADE = '#325a55'
export const CINNABAR = '#b55538'
export const SHADOW = '0 42px 90px -34px #1d37334f, 0 9px 20px -9px #1d373329, 0 0 0 1px #29383015'

/** Elapsed seconds within the current shot. */
export function useTime() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  return frame / fps
}

/** A continuous camera move with fixed endpoints outside the given interval. */
export function move(t: number, start: number, end: number, from = 0, to = 1) {
  return interpolate(t, [start, end], [from, to], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.65, 0, 0.2, 1),
  })
}
