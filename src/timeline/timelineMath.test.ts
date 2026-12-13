import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampOffset,
  computeStationOffset,
  findClosestStationIndex,
  computeTimelineProgress,
  wheelDeltaToOffsetDelta,
  computeRtlTrackTranslateX,
  computeCardVisualState,
} from './timelineMath';

test('clampOffset bounds offset within [0, maxOffset]', () => {
  assert.equal(clampOffset(-50, 1000), 0);
  assert.equal(clampOffset(420, 1000), 420);
  assert.equal(clampOffset(1400, 1000), 1000);
  assert.equal(clampOffset(100, 0), 0);
});

test('computeStationOffset and findClosestStationIndex stay consistent', () => {
  const step = 480;
  const count = 6;
  assert.equal(computeStationOffset(0, step, count), 0);
  assert.equal(computeStationOffset(3, step, count), 1440);
  assert.equal(computeStationOffset(9, step, count), 2400);

  assert.equal(findClosestStationIndex(0, step, count), 0);
  assert.equal(findClosestStationIndex(239, step, count), 0);
  assert.equal(findClosestStationIndex(241, step, count), 1);
  assert.equal(findClosestStationIndex(2390, step, count), 5);
});

test('computeTimelineProgress computes 0..100%', () => {
  assert.equal(computeTimelineProgress(0, 2400), 0);
  assert.equal(computeTimelineProgress(1200, 2400), 50);
  assert.equal(computeTimelineProgress(2400, 2400), 100);
  assert.equal(computeTimelineProgress(3000, 2400), 100);
});

test('wheelDeltaToOffsetDelta maps vertical wheel and RTL horizontal wheel correctly', () => {
  assert.equal(wheelDeltaToOffsetDelta(120, 0), 120);
  assert.equal(wheelDeltaToOffsetDelta(-120, 0), -120);
  assert.equal(wheelDeltaToOffsetDelta(10, -80), 80);
  assert.equal(wheelDeltaToOffsetDelta(10, 80), -80);
});

test('computeRtlTrackTranslateX centers card 0 and shifts rightward as offset increases', () => {
  assert.equal(computeRtlTrackTranslateX(0, 440), 220);
  assert.equal(computeRtlTrackTranslateX(480, 440), 700);
});

test('computeCardVisualState highlights centered card and softens distant cards', () => {
  const active = computeCardVisualState(2, 2);
  assert.equal(active.isActive, true);
  assert.equal(active.scale, 1.03);
  assert.equal(active.opacity, 1);

  const neighbor = computeCardVisualState(3, 2);
  assert.equal(neighbor.isActive, false);
  assert.ok(neighbor.scale < active.scale);
  assert.ok(neighbor.opacity < active.opacity);
});
