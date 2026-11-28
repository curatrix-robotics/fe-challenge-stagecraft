import type { Fixture, MarqueeRect, Point } from '../types/stage';

export function getCentroid(points: Point[]): Point {
  if (points.length === 0) return { x: 0, y: 0 };
  let x = 0;
  let y = 0;
  for (const p of points) {
    x += p.x;
    y += p.y;
  }
  return { x: x / points.length, y: y / points.length };
}

export function pointsToSvgString(points: Point[]): string {
  return points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
}

export function getBoundingBox(points: Point[]) {
  if (points.length === 0) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0 };
  }
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  return { minX, minY, maxX, maxY };
}

export function fixtureIntersectsRect(fixture: Fixture, rect: MarqueeRect): boolean {
  const left = Math.min(rect.startX, rect.currentX);
  const right = Math.max(rect.startX, rect.currentX);
  const top = Math.min(rect.startY, rect.currentY);
  const bottom = Math.max(rect.startY, rect.currentY);
  const box = getBoundingBox(fixture.points);
  return !(box.maxX < left || box.minX > right || box.maxY < top || box.minY > bottom);
}

export function getBeatMarkers(duration: number, bpm: number): number[] {
  const beatInterval = 60 / Math.max(bpm, 30);
  const markers: number[] = [];
  for (let t = 0; t <= duration + 0.001; t += beatInterval) {
    markers.push(Number(t.toFixed(3)));
  }
  return markers;
}

export function formatTime(seconds: number): string {
  const clamped = Math.max(0, seconds);
  const mins = Math.floor(clamped / 60);
  const secs = Math.floor(clamped % 60);
  const tenths = Math.floor((clamped - Math.floor(clamped)) * 100);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(tenths).padStart(2, '0')}`;
}
