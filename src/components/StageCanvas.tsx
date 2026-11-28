import React, { useEffect, useRef, useState } from 'react';
import { useEditor } from '../state/EditorContext';
import { STAGE_HEIGHT, STAGE_WIDTH, type Fixture, type Point } from '../types/stage';
import { fixtureIntersectsRect, getCentroid, pointsToSvgString } from '../utils/geometry';

interface DragState {
  kind: 'fixture' | 'vertex' | 'pan' | 'marquee';
  fixtureId?: string;
  vertexIndex?: number;
  lastClientX: number;
  lastClientY: number;
}

export const StageCanvas: React.FC = () => {
  const {
    fixtures,
    cues,
    links,
    currentTime,
    selectedFixtureIds,
    activeTool,
    viewport,
    setViewport,
    draftPolygon,
    setDraftPolygon,
    marqueeRect,
    setMarqueeRect,
    setIsDragging,
    selectFixtures,
    clearSelection,
    addFixture,
    moveFixtures,
    moveFixtureVertex,
    setActiveTool,
  } = useEditor();

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<DragState | null>(null);

  const [localFixtures, setLocalFixtures] = useState<Fixture[]>(fixtures);

  useEffect(() => {
    setLocalFixtures(fixtures);
  }, [fixtures]);

  const clientToStage = (clientX: number, clientY: number): Point => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * STAGE_WIDTH;
    const sy = ((clientY - rect.top) / rect.height) * STAGE_HEIGHT;
    return {
      x: (sx - viewport.x) / viewport.zoom,
      y: (sy - viewport.y) / viewport.zoom,
    };
  };

  const getActiveIntensity = (fixture: Fixture): number => {
    const active = cues.filter(
      (c) => c.fixtureId === fixture.id && currentTime >= c.startTime && currentTime <= c.endTime
    );
    if (active.length === 0) return 0.14;
    const peak = Math.max(...active.map((c) => c.targetIntensity));
    return Math.min(1, (peak / 100) * (fixture.intensity / 100) * 0.85 + 0.15);
  };

  const handleStagePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button === 1 || (e.button === 0 && e.altKey && activeTool === 'select')) {
      dragRef.current = { kind: 'pan', lastClientX: e.clientX, lastClientY: e.clientY };
      setIsDragging(true);
      return;
    }

    if (activeTool === 'draw-polygon') {
      const pt = clientToStage(e.clientX, e.clientY);
      setDraftPolygon((prev) => [...prev, pt]);
      return;
    }

    if (activeTool === 'select' && e.target === svgRef.current) {
      clearSelection();
      const svg = svgRef.current;
      const rect = svg.getBoundingClientRect();
      const sx = ((e.clientX - rect.left) / rect.width) * STAGE_WIDTH;
      const sy = ((e.clientY - rect.top) / rect.height) * STAGE_HEIGHT;
      dragRef.current = { kind: 'marquee', lastClientX: e.clientX, lastClientY: e.clientY };
      setMarqueeRect({ startX: sx, startY: sy, currentX: sx, currentY: sy });
      setIsDragging(true);
    }
  };

  const handleStageDoubleClick = () => {
    if (activeTool === 'draw-polygon' && draftPolygon.length >= 3) {
      const newFixture: Fixture = {
        id: `fix-${Date.now()}`,
        name: `Custom Beam ${localFixtures.length + 1}`,
        kind: 'beam',
        color: '#38bdf8',
        intensity: 85,
        points: draftPolygon,
        locked: false,
        hidden: false,
      };
      addFixture(newFixture);
      setDraftPolygon([]);
      setActiveTool('select');
    }
  };

  const handleFixturePointerDown = (e: React.PointerEvent, fixture: Fixture) => {
    if (activeTool !== 'select') return;
    e.stopPropagation();

    const alreadySelected = selectedFixtureIds.includes(fixture.id);
    if (!alreadySelected || e.shiftKey || e.metaKey) {
      selectFixtures([fixture.id], e.shiftKey || e.metaKey);
    }

    if (fixture.locked) return;

    dragRef.current = {
      kind: 'fixture',
      fixtureId: fixture.id,
      lastClientX: e.clientX,
      lastClientY: e.clientY,
    };
    setIsDragging(true);
  };

  const handleVertexPointerDown = (
    e: React.PointerEvent,
    fixture: Fixture,
    vertexIndex: number
  ) => {
    if (activeTool !== 'select' || fixture.locked) return;
    e.stopPropagation();
    dragRef.current = {
      kind: 'vertex',
      fixtureId: fixture.id,
      vertexIndex,
      lastClientX: e.clientX,
      lastClientY: e.clientY,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    if (!drag || !svgRef.current) return;

    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = STAGE_WIDTH / rect.width;
    const scaleY = STAGE_HEIGHT / rect.height;
    const rawDx = (e.clientX - drag.lastClientX) * scaleX;
    const rawDy = (e.clientY - drag.lastClientY) * scaleY;

    drag.lastClientX = e.clientX;
    drag.lastClientY = e.clientY;

    if (drag.kind === 'pan') {
      setViewport((v) => ({ ...v, x: v.x + rawDx, y: v.y + rawDy }));
      return;
    }

    if (drag.kind === 'marquee') {
      const sx = ((e.clientX - rect.left) / rect.width) * STAGE_WIDTH;
      const sy = ((e.clientY - rect.top) / rect.height) * STAGE_HEIGHT;
      setMarqueeRect((prev) => (prev ? { ...prev, currentX: sx, currentY: sy } : null));
      return;
    }

    if (drag.kind === 'fixture' && drag.fixtureId) {
      const idsToMove = selectedFixtureIds.includes(drag.fixtureId)
        ? selectedFixtureIds
        : [drag.fixtureId];
      moveFixtures(idsToMove, rawDx / viewport.zoom, rawDy / viewport.zoom);
      return;
    }

    if (drag.kind === 'vertex' && drag.fixtureId && drag.vertexIndex !== undefined) {
      const fixture = localFixtures.find((f) => f.id === drag.fixtureId);
      if (!fixture) return;
      const currentPt = fixture.points[drag.vertexIndex];
      if (!currentPt) return;
      moveFixtureVertex(drag.fixtureId, drag.vertexIndex, {
        x: currentPt.x + rawDx,
        y: currentPt.y + rawDy,
      });
    }
  };

  const handlePointerUp = () => {
    const drag = dragRef.current;
    if (!drag) return;

    if (drag.kind === 'marquee' && marqueeRect) {
      const matched = localFixtures
        .filter((f) => !f.hidden && fixtureIntersectsRect(f, marqueeRect))
        .map((f) => f.id);
      selectFixtures(matched, false);
      setMarqueeRect(null);
    }

    dragRef.current = null;
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setViewport((v) => ({
      ...v,
      zoom: Math.max(0.4, Math.min(3, Number((v.zoom + delta).toFixed(2)))),
    }));
  };

  const linkArrows = links
    .map((link) => {
      const fromCue = cues.find((c) => c.id === link.fromCueId);
      const toCue = cues.find((c) => c.id === link.toCueId);
      if (!fromCue || !toCue) return null;
      const fromFix = localFixtures.find((f) => f.id === fromCue.fixtureId);
      const toFix = localFixtures.find((f) => f.id === toCue.fixtureId);
      if (!fromFix || !toFix || fromFix.id === toFix.id) return null;
      return {
        id: link.id,
        from: getCentroid(fromFix.points),
        to: getCentroid(toFix.points),
      };
    })
    .filter((item): item is { id: string; from: Point; to: Point } => item !== null);

  return (
    <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-zinc-950">
      <div className="pointer-events-none absolute top-2.5 left-3 z-10 flex items-center gap-2 rounded-md border border-zinc-800/80 bg-zinc-900/85 px-2.5 py-1 text-[11px] text-zinc-400 backdrop-blur">
        <span>Stage Floorplan</span>
        <span className="text-zinc-600">•</span>
        <span>
          {activeTool === 'draw-polygon'
            ? 'Click to place beam vertices, double-click to finish (Esc to cancel)'
            : activeTool === 'link'
              ? 'Select cues on the timeline to wire trigger dependencies'
              : 'Drag beams/vertices • Shift+Click multi-select • Alt+Drag pan'}
        </span>
      </div>

      <svg
        ref={svgRef}
        data-testid="stage-canvas"
        viewBox={`0 0 ${STAGE_WIDTH} ${STAGE_HEIGHT}`}
        onPointerDown={handleStagePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onDoubleClick={handleStageDoubleClick}
        onWheel={handleWheel}
        className="h-full w-full select-none"
      >
        <defs>
          <pattern id="stage-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#27272a" strokeWidth="1" />
          </pattern>
          <marker
            id="cue-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
          </marker>
        </defs>

        <g transform={`translate(${viewport.x} ${viewport.y}) scale(${viewport.zoom})`}>
          {/* Stage boundary & grid */}
          <rect
            x="20"
            y="20"
            width={STAGE_WIDTH - 40}
            height={STAGE_HEIGHT - 40}
            rx="12"
            fill="url(#stage-grid)"
            stroke="#3f3f46"
            strokeWidth="1.5"
            pointerEvents="none"
          />
          <text
            x={STAGE_WIDTH / 2}
            y="42"
            textAnchor="middle"
            fill="#52525b"
            fontSize="11"
            letterSpacing="3"
            pointerEvents="none"
          >
            UPSTAGE — BACKDROP
          </text>
          <text
            x={STAGE_WIDTH / 2}
            y={STAGE_HEIGHT - 28}
            textAnchor="middle"
            fill="#52525b"
            fontSize="11"
            letterSpacing="3"
            pointerEvents="none"
          >
            DOWNSTAGE — PROSCENIUM / AUDIENCE
          </text>

          {/* Fixture polygons */}
          {localFixtures.map((fixture) => {
            if (fixture.hidden) return null;
            const selected = selectedFixtureIds.includes(fixture.id);
            const alpha = getActiveIntensity(fixture);
            const centroid = getCentroid(fixture.points);

            return (
              <g key={fixture.id} data-testid={`canvas-fixture-${fixture.id}`}>
                <polygon
                  points={pointsToSvgString(fixture.points)}
                  fill={fixture.color}
                  fillOpacity={alpha * 0.42}
                  stroke={selected ? '#fbbf24' : fixture.color}
                  strokeWidth={selected ? 2.5 / viewport.zoom : 1.5 / viewport.zoom}
                  strokeDasharray={fixture.locked ? '5 3' : undefined}
                  onPointerDown={(e) => handleFixturePointerDown(e, fixture)}
                  className={fixture.locked ? 'cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'}
                />

                {localFixtures.length <= 30 && (
                  <text
                    x={centroid.x}
                    y={centroid.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#f4f4f5"
                    fontSize={11 / Math.sqrt(viewport.zoom)}
                    pointerEvents="none"
                    opacity={selected ? 1 : 0.72}
                  >
                    {fixture.name}
                  </text>
                )}

                {selected &&
                  !fixture.locked &&
                  fixture.points.map((pt, idx) => (
                    <circle
                      key={`${fixture.id}-v-${idx}`}
                      data-testid={`vertex-${fixture.id}-${idx}`}
                      cx={pt.x}
                      cy={pt.y}
                      r={5.5 / viewport.zoom}
                      fill="#18181b"
                      stroke="#fbbf24"
                      strokeWidth={2 / viewport.zoom}
                      onPointerDown={(e) => handleVertexPointerDown(e, fixture, idx)}
                      className="cursor-crosshair"
                    />
                  ))}
              </g>
            );
          })}

          {/* Dependency link overlay arrows */}
          {linkArrows.map((arrow) => (
            <line
              key={arrow.id}
              x1={arrow.from.x}
              y1={arrow.from.y}
              x2={arrow.to.x}
              y2={arrow.to.y}
              stroke="#f59e0b"
              strokeWidth={1.5 / viewport.zoom}
              strokeDasharray="6 4"
              opacity={0.7}
              markerEnd="url(#cue-arrow)"
              pointerEvents="none"
            />
          ))}

          {/* Active draft polygon */}
          {draftPolygon.length > 0 && (
            <g pointerEvents="none">
              <polyline
                points={pointsToSvgString(draftPolygon)}
                fill="#38bdf8"
                fillOpacity={0.18}
                stroke="#38bdf8"
                strokeWidth={2 / viewport.zoom}
                strokeDasharray="4 3"
              />
              {draftPolygon.map((pt, i) => (
                <circle
                  key={`draft-${i}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={4.5 / viewport.zoom}
                  fill="#38bdf8"
                />
              ))}
            </g>
          )}
        </g>

        {/* Marquee selection overlay */}
        {marqueeRect && (
          <rect
            data-testid="marquee-rect"
            x={Math.min(marqueeRect.startX, marqueeRect.currentX)}
            y={Math.min(marqueeRect.startY, marqueeRect.currentY)}
            width={Math.abs(marqueeRect.currentX - marqueeRect.startX)}
            height={Math.abs(marqueeRect.currentY - marqueeRect.startY)}
            fill="#f59e0b"
            fillOpacity={0.12}
            stroke="#fbbf24"
            strokeWidth={1.25}
            strokeDasharray="4 3"
            pointerEvents="none"
          />
        )}
      </svg>
    </div>
  );
};
