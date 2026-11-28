import type { Cue, CueLink, Lane } from '../types/stage';

/**
 * Checks whether a proposed time range overlaps an existing cue on the same lane.
 */
export function hasLaneOverlap(
  cues: Cue[],
  lanes: Lane[],
  laneId: string,
  startTime: number,
  endTime: number,
  excludeCueId?: string
): boolean {
  const lane = lanes.find((l) => l.id === laneId);
  if (!lane || !lane.exclusive) return false;

  return cues.some((cue) => {
    if (cue.laneId !== laneId) return false;
    if (cue.id === excludeCueId) return false;
    return startTime < cue.endTime && endTime > cue.startTime;
  });
}

/**
 * Prevents circular cue trigger chains.
 */
export function wouldCreateCycle(links: CueLink[], fromCueId: string, toCueId: string): boolean {
  if (fromCueId === toCueId) return true;
  return links.some((link) => link.fromCueId === toCueId && link.toCueId === fromCueId);
}

/**
 * Snaps a candidate timestamp to nearby beat markers or neighboring cue edges.
 */
export function snapTime(
  time: number,
  beatMarkers: number[],
  otherCues: Cue[],
  enabled: boolean
): { time: number; snappedTo: number | null } {
  if (!enabled) {
    return { time, snappedTo: null };
  }

  const thresholdSeconds = 0.25;
  const targets: number[] = [...beatMarkers];
  for (const c of otherCues) {
    targets.push(c.startTime, c.endTime);
  }

  let best = time;
  let bestDist = thresholdSeconds;
  let snappedTo: number | null = null;

  for (const target of targets) {
    const dist = Math.abs(time - target);
    if (dist < bestDist) {
      bestDist = dist;
      best = target;
      snappedTo = target;
    }
  }

  return { time: Number(best.toFixed(3)), snappedTo };
}
