export interface CardVisualState {
  scale: number;
  opacity: number;
  isActive: boolean;
  distance: number;
}

export function clampOffset(offset: number, maxOffset: number): number {
  if (!Number.isFinite(offset) || !Number.isFinite(maxOffset) || maxOffset <= 0) {
    return 0;
  }
  return Math.max(0, Math.min(maxOffset, offset));
}

export function computeStationOffset(index: number, stepWidth: number, count: number): number {
  if (count <= 1 || stepWidth <= 0) return 0;
  const clampedIndex = Math.max(0, Math.min(count - 1, Math.round(index)));
  return clampedIndex * stepWidth;
}

export function findClosestStationIndex(offset: number, stepWidth: number, count: number): number {
  if (count <= 1 || stepWidth <= 0) return 0;
  const raw = Math.round(offset / stepWidth);
  return Math.max(0, Math.min(count - 1, raw));
}

export function computeTimelineProgress(offset: number, maxOffset: number): number {
  if (!Number.isFinite(maxOffset) || maxOffset <= 0) return 0;
  const ratio = clampOffset(offset, maxOffset) / maxOffset;
  return Math.round(ratio * 100);
}

export function wheelDeltaToOffsetDelta(deltaY: number, deltaX: number): number {
  if (Math.abs(deltaX) > Math.abs(deltaY)) {
    return -deltaX;
  }
  return deltaY;
}

export function computeRtlTrackTranslateX(offset: number, cardWidth: number): number {
  return cardWidth / 2 + offset;
}

export function computeCardVisualState(cardIndex: number, continuousIndex: number): CardVisualState {
  const distance = Math.abs(cardIndex - continuousIndex);
  const clampedDist = Math.min(1.5, distance);
  const scale = Number((1.03 - clampedDist * 0.1).toFixed(4));
  const opacity = Number(Math.max(0.45, 1 - clampedDist * 0.36).toFixed(4));
  return {
    scale,
    opacity,
    isActive: distance < 0.45,
    distance,
  };
}
