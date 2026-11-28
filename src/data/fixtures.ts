import type { Cue, CueLink, Fixture, Lane, StageDocument } from '../types/stage';

const BASE_LANES: Lane[] = [
  { id: 'lane-truss-a', name: 'Overhead Truss A', exclusive: true, color: '#f59e0b' },
  { id: 'lane-rig-b', name: 'Moving Head Rig B', exclusive: true, color: '#38bdf8' },
  { id: 'lane-follow', name: 'Followspot Bridge', exclusive: true, color: '#f43f5e' },
  { id: 'lane-wash', name: 'Stage Wash Zones', exclusive: false, color: '#a855f7' },
  { id: 'lane-cyc', name: 'Backstage Cyclorama', exclusive: false, color: '#10b981' },
  { id: 'lane-floor', name: 'Floor Practicals', exclusive: false, color: '#fb923c' },
];

export function createOpeningActScene(): StageDocument {
  const fixtures: Fixture[] = [
    {
      id: 'fix-1',
      name: 'Center Key Beam',
      kind: 'beam',
      color: '#f59e0b',
      intensity: 90,
      points: [
        { x: 430, y: 120 },
        { x: 570, y: 120 },
        { x: 630, y: 390 },
        { x: 370, y: 390 },
      ],
      locked: false,
      hidden: false,
    },
    {
      id: 'fix-2',
      name: 'Stage Left Sweep',
      kind: 'beam',
      color: '#38bdf8',
      intensity: 80,
      points: [
        { x: 140, y: 110 },
        { x: 260, y: 140 },
        { x: 320, y: 420 },
        { x: 110, y: 370 },
      ],
      locked: false,
      hidden: false,
    },
    {
      id: 'fix-3',
      name: 'Stage Right Sweep',
      kind: 'beam',
      color: '#38bdf8',
      intensity: 75,
      points: [
        { x: 740, y: 140 },
        { x: 860, y: 110 },
        { x: 890, y: 370 },
        { x: 680, y: 420 },
      ],
      locked: false,
      hidden: false,
    },
    {
      id: 'fix-4',
      name: 'Downstage Solo Spot',
      kind: 'spot',
      color: '#f43f5e',
      intensity: 95,
      points: [
        { x: 460, y: 410 },
        { x: 540, y: 410 },
        { x: 570, y: 485 },
        { x: 500, y: 530 },
        { x: 430, y: 485 },
      ],
      locked: false,
      hidden: false,
    },
    {
      id: 'fix-5',
      name: 'Deep Indigo Wash',
      kind: 'wash',
      color: '#a855f7',
      intensity: 60,
      points: [
        { x: 180, y: 210 },
        { x: 820, y: 210 },
        { x: 860, y: 470 },
        { x: 140, y: 470 },
      ],
      locked: false,
      hidden: false,
    },
    {
      id: 'fix-6',
      name: 'Upstage Cyc Horizon',
      kind: 'wash',
      color: '#10b981',
      intensity: 70,
      points: [
        { x: 90, y: 45 },
        { x: 910, y: 45 },
        { x: 910, y: 145 },
        { x: 90, y: 145 },
      ],
      locked: false,
      hidden: false,
    },
    {
      id: 'fix-7',
      name: 'Left Apron Practical',
      kind: 'spot',
      color: '#fb923c',
      intensity: 65,
      points: [
        { x: 210, y: 455 },
        { x: 300, y: 455 },
        { x: 315, y: 535 },
        { x: 195, y: 535 },
      ],
      locked: false,
      hidden: false,
    },
    {
      id: 'fix-8',
      name: 'Right Apron Practical',
      kind: 'spot',
      color: '#fb923c',
      intensity: 65,
      points: [
        { x: 700, y: 455 },
        { x: 790, y: 455 },
        { x: 805, y: 535 },
        { x: 685, y: 535 },
      ],
      locked: false,
      hidden: false,
    },
  ];

  const cues: Cue[] = [
    {
      id: 'cue-1',
      fixtureId: 'fix-1',
      laneId: 'lane-truss-a',
      label: 'Overture Warm Up',
      startTime: 0.5,
      endTime: 6.0,
      targetIntensity: 90,
    },
    {
      id: 'cue-2',
      fixtureId: 'fix-1',
      laneId: 'lane-truss-a',
      label: 'Chorus Peak',
      startTime: 8.0,
      endTime: 15.0,
      targetIntensity: 100,
    },
    {
      id: 'cue-3',
      fixtureId: 'fix-1',
      laneId: 'lane-truss-a',
      label: 'Finale Hold',
      startTime: 18.0,
      endTime: 28.0,
      targetIntensity: 95,
    },
    {
      id: 'cue-4',
      fixtureId: 'fix-2',
      laneId: 'lane-rig-b',
      label: 'Left Sweep In',
      startTime: 2.0,
      endTime: 8.5,
      targetIntensity: 80,
    },
    {
      id: 'cue-5',
      fixtureId: 'fix-3',
      laneId: 'lane-rig-b',
      label: 'Right Counter Sweep',
      startTime: 9.5,
      endTime: 16.5,
      targetIntensity: 85,
    },
    {
      id: 'cue-6',
      fixtureId: 'fix-2',
      laneId: 'lane-rig-b',
      label: 'Dual Crossfade',
      startTime: 19.0,
      endTime: 26.0,
      targetIntensity: 90,
    },
    {
      id: 'cue-7',
      fixtureId: 'fix-4',
      laneId: 'lane-follow',
      label: 'Solo Entrance',
      startTime: 6.0,
      endTime: 14.0,
      targetIntensity: 100,
    },
    {
      id: 'cue-8',
      fixtureId: 'fix-4',
      laneId: 'lane-follow',
      label: 'Encore Pin Spot',
      startTime: 20.0,
      endTime: 30.0,
      targetIntensity: 100,
    },
    {
      id: 'cue-9',
      fixtureId: 'fix-5',
      laneId: 'lane-wash',
      label: 'Ambient Midnight Base',
      startTime: 0.0,
      endTime: 18.0,
      targetIntensity: 55,
    },
    {
      id: 'cue-10',
      fixtureId: 'fix-5',
      laneId: 'lane-wash',
      label: 'Deep Swell Overlay',
      startTime: 10.0,
      endTime: 24.0,
      targetIntensity: 75,
    },
    {
      id: 'cue-11',
      fixtureId: 'fix-6',
      laneId: 'lane-cyc',
      label: 'Horizon Fade In',
      startTime: 1.0,
      endTime: 29.0,
      targetIntensity: 70,
    },
    {
      id: 'cue-12',
      fixtureId: 'fix-7',
      laneId: 'lane-floor',
      label: 'Apron Glow L',
      startTime: 4.0,
      endTime: 12.0,
      targetIntensity: 65,
    },
    {
      id: 'cue-13',
      fixtureId: 'fix-8',
      laneId: 'lane-floor',
      label: 'Apron Glow R',
      startTime: 8.0,
      endTime: 20.0,
      targetIntensity: 65,
    },
  ];

  const links: CueLink[] = [
    { id: 'link-1', fromCueId: 'cue-1', toCueId: 'cue-7', kind: 'triggers' },
    { id: 'link-2', fromCueId: 'cue-7', toCueId: 'cue-2', kind: 'triggers' },
    { id: 'link-3', fromCueId: 'cue-4', toCueId: 'cue-5', kind: 'triggers' },
    { id: 'link-4', fromCueId: 'cue-2', toCueId: 'cue-3', kind: 'triggers' },
  ];

  return {
    id: 'scene-opening-act',
    title: 'Act I — Midnight Overture',
    duration: 32,
    bpm: 120,
    fixtures,
    lanes: BASE_LANES.map((l) => ({ ...l })),
    cues,
    links,
  };
}

const PALETTE = ['#f59e0b', '#38bdf8', '#f43f5e', '#a855f7', '#10b981', '#fb923c', '#eab308', '#ec4899'];

export function createStressScene(): StageDocument {
  const lanes: Lane[] = [
    ...BASE_LANES.map((l) => ({ ...l })),
    { id: 'lane-truss-c', name: 'Overhead Truss C', exclusive: true, color: '#eab308' },
    { id: 'lane-truss-d', name: 'Side Boom Left', exclusive: true, color: '#ec4899' },
    { id: 'lane-fx-1', name: 'Strobe Array', exclusive: false, color: '#22d3ee' },
    { id: 'lane-fx-2', name: 'Audience Blinders', exclusive: false, color: '#f97316' },
  ];

  const fixtures: Fixture[] = [];
  const cues: Cue[] = [];
  const links: CueLink[] = [];

  const cols = 16;
  const rows = 10;
  let fixtureIndex = 1;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const id = `stress-fix-${fixtureIndex}`;
      const cx = 60 + c * 58;
      const cy = 50 + r * 54;
      const halfW = 18;
      const halfH = 16;
      const color = PALETTE[(r * cols + c) % PALETTE.length];
      fixtures.push({
        id,
        name: `Rig ${r + 1}-${c + 1}`,
        kind: fixtureIndex % 3 === 0 ? 'wash' : fixtureIndex % 2 === 0 ? 'spot' : 'beam',
        color,
        intensity: 60 + ((fixtureIndex * 7) % 40),
        points: [
          { x: cx - halfW, y: cy - halfH },
          { x: cx + halfW, y: cy - halfH },
          { x: cx + halfW + 4, y: cy + halfH },
          { x: cx - halfW - 4, y: cy + halfH },
        ],
        locked: false,
        hidden: false,
      });
      fixtureIndex++;
    }
  }

  let cueIndex = 1;
  // Distribute non-overlapping cues on exclusive lanes and dense overlapping cues on layered lanes
  lanes.forEach((lane, laneIdx) => {
    if (lane.exclusive) {
      let cursor = 0.5;
      while (cursor < 56) {
        const dur = 1.5 + ((cueIndex % 4) * 0.5);
        const fix = fixtures[(cueIndex * 3) % fixtures.length];
        cues.push({
          id: `stress-cue-${cueIndex}`,
          fixtureId: fix.id,
          laneId: lane.id,
          label: `Seq ${laneIdx + 1}.${cueIndex}`,
          startTime: Number(cursor.toFixed(2)),
          endTime: Number((cursor + dur).toFixed(2)),
          targetIntensity: 70 + (cueIndex % 30),
        });
        cursor += dur + 0.5;
        cueIndex++;
      }
    } else {
      for (let i = 0; i < 72; i++) {
        const start = Number(((i * 0.75) % 54).toFixed(2));
        const dur = Number((1.5 + (i % 5) * 0.75).toFixed(2));
        const fix = fixtures[(laneIdx * 23 + i) % fixtures.length];
        cues.push({
          id: `stress-cue-${cueIndex}`,
          fixtureId: fix.id,
          laneId: lane.id,
          label: `Layer ${laneIdx + 1}.${i + 1}`,
          startTime: start,
          endTime: Math.min(60, Number((start + dur).toFixed(2))),
          targetIntensity: 50 + (i % 50),
        });
        cueIndex++;
      }
    }
  });

  for (let i = 0; i < 20; i++) {
    const from = cues[i * 2];
    const to = cues[i * 2 + 1];
    if (from && to && from.startTime <= to.startTime) {
      links.push({
        id: `stress-link-${i + 1}`,
        fromCueId: from.id,
        toCueId: to.id,
        kind: 'triggers',
      });
    }
  }

  return {
    id: 'scene-stress',
    title: 'Festival Finale (160 Fixtures / 450+ Cues)',
    duration: 60,
    bpm: 128,
    fixtures,
    lanes,
    cues,
    links,
  };
}
