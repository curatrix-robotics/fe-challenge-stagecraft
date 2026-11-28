import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Lock, Pause, Play, Plus, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { useEditor } from '../state/EditorContext';
import type { Cue } from '../types/stage';
import { snapTime } from '../utils/constraints';
import { formatTime, getBeatMarkers } from '../utils/geometry';

interface TimelineDrag {
  mode: 'move' | 'resize-left' | 'resize-right' | 'scrub';
  cueId?: string;
  startClientX: number;
  initialStartTime: number;
  initialEndTime: number;
  altBypass: boolean;
}

const LANE_LABEL_WIDTH = 176;

export const CueTimeline: React.FC = () => {
  const {
    documentMeta,
    fixtures,
    lanes,
    cues,
    links,
    currentTime,
    isPlaying,
    timelineZoom,
    setTimelineZoom,
    snapEnabled,
    selectedCueIds,
    selectedFixtureIds,
    activeTool,
    linkSourceCueId,
    setLinkSourceCueId,
    setCurrentTime,
    togglePlayback,
    selectCues,
    addCue,
    updateCue,
    moveSelectedCues,
    addLink,
    setStatusMessage,
  } = useEditor();

  const [localCues, setLocalCues] = useState<Cue[]>(cues);
  const [snapGuideTime, setSnapGuideTime] = useState<number | null>(null);
  const trackAreaRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<TimelineDrag | null>(null);

  useEffect(() => {
    setLocalCues(cues);
  }, [cues]);

  const beatMarkers = useMemo(
    () => getBeatMarkers(documentMeta.duration, documentMeta.bpm),
    [documentMeta.duration, documentMeta.bpm]
  );

  const timelineWidth = Math.max(800, documentMeta.duration * timelineZoom);

  const clientXToTime = (clientX: number): number => {
    const el = trackAreaRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const px = clientX - rect.left + el.scrollLeft;
    return Math.max(0, Math.min(documentMeta.duration, px / timelineZoom));
  };

  const handleRulerPointerDown = (e: React.PointerEvent) => {
    setCurrentTime(clientXToTime(e.clientX));
    dragRef.current = {
      mode: 'scrub',
      startClientX: e.clientX,
      initialStartTime: 0,
      initialEndTime: 0,
      altBypass: e.altKey,
    };
  };

  const handleCuePointerDown = (
    e: React.PointerEvent,
    cue: Cue,
    mode: 'move' | 'resize-left' | 'resize-right'
  ) => {
    e.stopPropagation();

    if (activeTool === 'link') {
      if (!linkSourceCueId) {
        setLinkSourceCueId(cue.id);
        setStatusMessage(`Linking from "${cue.label}" — click a target cue.`);
      } else {
        addLink(linkSourceCueId, cue.id);
        setLinkSourceCueId(null);
      }
      return;
    }

    const alreadySelected = selectedCueIds.includes(cue.id);
    if (!alreadySelected || e.shiftKey || e.metaKey) {
      selectCues([cue.id], e.shiftKey || e.metaKey);
    }

    dragRef.current = {
      mode,
      cueId: cue.id,
      startClientX: e.clientX,
      initialStartTime: cue.startTime,
      initialEndTime: cue.endTime,
      altBypass: e.altKey,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;

    if (drag.mode === 'scrub') {
      setCurrentTime(clientXToTime(e.clientX));
      return;
    }

    if (!drag.cueId) return;
    const cue = localCues.find((c) => c.id === drag.cueId);
    if (!cue) return;

    const deltaSec = (e.clientX - drag.startClientX) / timelineZoom;
    const otherCues = localCues.filter((c) => c.id !== cue.id);
    const shouldSnap = snapEnabled && !drag.altBypass;

    if (drag.mode === 'move') {
      const candidateStart = Math.max(0, drag.initialStartTime + deltaSec);
      const snapped = snapTime(candidateStart, beatMarkers, otherCues, shouldSnap);
      setSnapGuideTime(snapped.snappedTo);
      const actualDelta = snapped.time - cue.startTime;
      if (Math.abs(actualDelta) > 0.001) {
        moveSelectedCues(actualDelta, cue.id);
      }
      return;
    }

    if (drag.mode === 'resize-left') {
      const candidateStart = Math.max(0, drag.initialStartTime + deltaSec);
      const snapped = snapTime(candidateStart, beatMarkers, otherCues, shouldSnap);
      setSnapGuideTime(snapped.snappedTo);
      updateCue(cue.id, { startTime: snapped.time }, false);
      return;
    }

    if (drag.mode === 'resize-right') {
      const candidateEnd = Math.min(documentMeta.duration, drag.initialEndTime + deltaSec);
      const snapped = snapTime(candidateEnd, beatMarkers, otherCues, shouldSnap);
      setSnapGuideTime(snapped.snappedTo);
      updateCue(cue.id, { endTime: snapped.time }, false);
    }
  };

  const handlePointerUp = () => {
    dragRef.current = null;
    setSnapGuideTime(null);
  };

  const handleQuickAddCue = (laneId: string) => {
    const targetFixtureId = selectedFixtureIds[0] ?? fixtures[0]?.id;
    if (!targetFixtureId) return;
    const start = Number(currentTime.toFixed(2));
    const end = Math.min(documentMeta.duration, Number((start + 3).toFixed(2)));
    addCue({
      id: `cue-${Date.now()}`,
      fixtureId: targetFixtureId,
      laneId,
      label: `Cue @ ${start.toFixed(1)}s`,
      startTime: start,
      endTime: end,
      targetIntensity: 85,
    });
  };

  const fixtureNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const f of fixtures) map.set(f.id, f.name);
    return map;
  }, [fixtures]);

  return (
    <section
      data-testid="cue-timeline"
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className="flex h-72 shrink-0 flex-col border-t border-zinc-800 bg-zinc-900 select-none"
    >
      {/* Transport Bar */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-zinc-800 bg-zinc-900/95 px-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={isPlaying ? 'Pause' : 'Play'}
            onClick={togglePlayback}
            className="flex h-7 w-7 items-center justify-center rounded-md bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40 hover:bg-amber-500/30"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            aria-label="Rewind to start"
            onClick={() => setCurrentTime(0)}
            className="flex h-7 w-7 items-center justify-center rounded-md border border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <div
            data-testid="playhead-readout"
            className="rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1 font-mono text-xs tabular-nums text-amber-300"
          >
            {formatTime(currentTime)}
          </div>

          <span className="text-xs text-zinc-500">
            {documentMeta.bpm} BPM • {documentMeta.duration}s
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] text-zinc-500">
            {links.length} link{links.length === 1 ? '' : 's'}
          </span>
          <div className="flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-950 px-1 py-0.5">
            <button
              type="button"
              aria-label="Timeline Zoom Out"
              onClick={() => setTimelineZoom((z) => Math.max(12, z - 8))}
              className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[54px] text-center text-[11px] tabular-nums text-zinc-400">
              {timelineZoom}px/s
            </span>
            <button
              type="button"
              aria-label="Timeline Zoom In"
              onClick={() => setTimelineZoom((z) => Math.min(120, z + 8))}
              className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Tracks + Ruler */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Lane Headers */}
        <div
          style={{ width: LANE_LABEL_WIDTH }}
          className="flex shrink-0 flex-col border-r border-zinc-800 bg-zinc-900"
        >
          <div className="flex h-7 shrink-0 items-center border-b border-zinc-800 px-3 text-[10px] font-semibold tracking-wider text-zinc-500 uppercase">
            Hardware Lanes
          </div>
          <div className="flex-1 overflow-y-auto">
            {lanes.map((lane) => (
              <div
                key={lane.id}
                className="flex h-9 items-center justify-between border-b border-zinc-800/70 px-2.5 text-xs"
              >
                <div className="flex min-w-0 items-center gap-1.5">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: lane.color }}
                  />
                  <span className="truncate text-zinc-300">{lane.name}</span>
                  {lane.exclusive && (
                    <span title="Exclusive hardware channel (no overlapping cues)">
                      <Lock className="h-3 w-3 shrink-0 text-amber-400/80" />
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  title={`Add cue on ${lane.name} at playhead`}
                  onClick={() => handleQuickAddCue(lane.id)}
                  className="rounded p-0.5 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Scrollable Track Grid */}
        <div ref={trackAreaRef} className="relative flex-1 overflow-auto bg-zinc-950">
          <div style={{ width: timelineWidth }} className="relative min-h-full">
            {/* Time Ruler */}
            <div
              onPointerDown={handleRulerPointerDown}
              className="sticky top-0 z-20 flex h-7 cursor-ew-resize items-end border-b border-zinc-800 bg-zinc-900/95"
            >
              {Array.from({ length: Math.ceil(documentMeta.duration) + 1 }, (_, sec) => (
                <div
                  key={sec}
                  style={{ left: sec * timelineZoom }}
                  className="absolute bottom-0 flex flex-col items-start border-l border-zinc-700 pl-1"
                >
                  <span className="pb-1 font-mono text-[10px] text-zinc-500">{sec}s</span>
                </div>
              ))}
            </div>

            {/* Beat gridlines */}
            <div className="pointer-events-none absolute inset-0 top-7">
              {beatMarkers.map((t, i) => (
                <div
                  key={i}
                  style={{ left: t * timelineZoom }}
                  className={`absolute top-0 bottom-0 w-px ${
                    i % 4 === 0 ? 'bg-zinc-800/80' : 'bg-zinc-900/80'
                  }`}
                />
              ))}
            </div>

            {/* Snap guide */}
            {snapGuideTime !== null && (
              <div
                style={{ left: snapGuideTime * timelineZoom }}
                className="pointer-events-none absolute top-0 bottom-0 z-30 w-px bg-sky-400"
              />
            )}

            {/* Playhead needle */}
            <div
              style={{ left: currentTime * timelineZoom }}
              className="pointer-events-none absolute top-0 bottom-0 z-30 w-0.5 bg-amber-400"
            >
              <div className="absolute -top-0 -left-1.5 h-3 w-3.5 rounded-b-sm bg-amber-400" />
            </div>

            {/* Lanes & Cue Spans */}
            <div>
              {lanes.map((lane) => {
                const laneCues = localCues.filter((c) => c.laneId === lane.id);
                return (
                  <div
                    key={lane.id}
                    data-testid={`timeline-lane-${lane.id}`}
                    className="relative h-9 border-b border-zinc-800/70"
                  >
                    {laneCues.map((cue) => {
                      const selected = selectedCueIds.includes(cue.id);
                      const isLinkSource = linkSourceCueId === cue.id;
                      const leftPx = cue.startTime * timelineZoom;
                      const widthPx = Math.max(8, (cue.endTime - cue.startTime) * timelineZoom);

                      return (
                        <div
                          key={cue.id}
                          data-testid={`cue-span-${cue.id}`}
                          style={{
                            left: leftPx,
                            width: widthPx,
                            borderColor: isLinkSource
                              ? '#38bdf8'
                              : selected
                                ? '#fbbf24'
                                : lane.color,
                            backgroundColor: `${lane.color}28`,
                          }}
                          onPointerDown={(e) => handleCuePointerDown(e, cue, 'move')}
                          className={`group absolute top-1 bottom-1 flex cursor-grab items-center overflow-hidden rounded border px-2 text-[11px] font-medium text-zinc-100 active:cursor-grabbing ${
                            selected ? 'z-10 ring-1 ring-amber-400' : ''
                          }`}
                        >
                          {/* Left resize handle */}
                          <div
                            data-testid={`cue-resize-left-${cue.id}`}
                            onPointerDown={(e) => handleCuePointerDown(e, cue, 'resize-left')}
                            className="absolute top-0 bottom-0 left-0 w-2 cursor-ew-resize hover:bg-amber-400/50"
                          />

                          <span className="truncate">
                            {cue.label}
                            <span className="ml-1.5 text-[10px] text-zinc-400">
                              ({fixtureNameById.get(cue.fixtureId) ?? cue.fixtureId})
                            </span>
                          </span>

                          {/* Right resize handle */}
                          <div
                            data-testid={`cue-resize-right-${cue.id}`}
                            onPointerDown={(e) => handleCuePointerDown(e, cue, 'resize-right')}
                            className="absolute top-0 right-0 bottom-0 w-2 cursor-ew-resize hover:bg-amber-400/50"
                          />
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
