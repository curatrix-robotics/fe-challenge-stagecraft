import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { createOpeningActScene, createStressScene } from '../data/fixtures';
import type {
  Cue,
  CueLink,
  EditorSnapshot,
  Fixture,
  Lane,
  MarqueeRect,
  Point,
  StageDocument,
  ToolMode,
  Viewport,
} from '../types/stage';
import { hasLaneOverlap, wouldCreateCycle } from '../utils/constraints';

export type ScenePresetId = 'opening-act' | 'stress';

interface EditorContextValue {
  scenePreset: ScenePresetId;
  documentMeta: { id: string; title: string; duration: number; bpm: number };
  fixtures: Fixture[];
  lanes: Lane[];
  cues: Cue[];
  links: CueLink[];

  selectedFixtureIds: string[];
  selectedCueIds: string[];
  activeTool: ToolMode;
  viewport: Viewport;
  timelineZoom: number; // pixels per second
  snapEnabled: boolean;
  statusMessage: string | null;

  currentTime: number;
  isPlaying: boolean;

  isDragging: boolean;
  isDrawing: boolean;
  isLinking: boolean;
  draftPolygon: Point[];
  linkSourceCueId: string | null;
  marqueeRect: MarqueeRect | null;

  historyIndex: number;
  historyLength: number;
  canUndo: boolean;
  canRedo: boolean;

  loadScene: (preset: ScenePresetId) => void;
  setActiveTool: (tool: ToolMode) => void;
  setViewport: React.Dispatch<React.SetStateAction<Viewport>>;
  setTimelineZoom: React.Dispatch<React.SetStateAction<number>>;
  setSnapEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  setCurrentTime: (t: number) => void;
  togglePlayback: () => void;
  setStatusMessage: (msg: string | null) => void;

  setIsDragging: (v: boolean) => void;
  setIsDrawing: (v: boolean) => void;
  setIsLinking: (v: boolean) => void;
  setDraftPolygon: React.Dispatch<React.SetStateAction<Point[]>>;
  setLinkSourceCueId: (id: string | null) => void;
  setMarqueeRect: React.Dispatch<React.SetStateAction<MarqueeRect | null>>;

  selectFixtures: (ids: string[], additive?: boolean) => void;
  selectCues: (ids: string[], additive?: boolean) => void;
  clearSelection: () => void;

  addFixture: (fixture: Fixture) => void;
  updateFixture: (id: string, patch: Partial<Fixture>) => void;
  moveFixtures: (ids: string[], dx: number, dy: number) => void;
  moveFixtureVertex: (fixtureId: string, vertexIndex: number, nextPoint: Point) => void;

  addCue: (cue: Cue) => boolean;
  updateCue: (id: string, patch: Partial<Cue>, checkExclusive?: boolean) => boolean;
  moveSelectedCues: (deltaSeconds: number, clickedCueId: string) => void;

  addLink: (fromCueId: string, toCueId: string) => { ok: boolean; reason?: string };
  removeLink: (linkId: string) => void;

  deleteSelected: () => void;
  cancelActiveInteraction: () => void;
  undo: () => void;
  redo: () => void;
}

const EditorContext = createContext<EditorContextValue | null>(null);

function makeInitialDoc(preset: ScenePresetId): StageDocument {
  return preset === 'stress' ? createStressScene() : createOpeningActScene();
}

export const EditorProvider: React.FC<{ children: React.ReactNode; initialPreset?: ScenePresetId }> = ({
  children,
  initialPreset = 'opening-act',
}) => {
  const initialDoc = useRef<StageDocument>(makeInitialDoc(initialPreset)).current;

  const [scenePreset, setScenePreset] = useState<ScenePresetId>(initialPreset);
  const [documentMeta, setDocumentMeta] = useState({
    id: initialDoc.id,
    title: initialDoc.title,
    duration: initialDoc.duration,
    bpm: initialDoc.bpm,
  });

  const [fixtures, setFixtures] = useState<Fixture[]>(initialDoc.fixtures);
  const [lanes, setLanes] = useState<Lane[]>(initialDoc.lanes);
  const [cues, setCues] = useState<Cue[]>(initialDoc.cues);
  const [links, setLinks] = useState<CueLink[]>(initialDoc.links);

  const [selectedFixtureIds, setSelectedFixtureIds] = useState<string[]>(['fix-1']);
  const [selectedCueIds, setSelectedCueIds] = useState<string[]>(['cue-1']);
  const [activeTool, setActiveToolState] = useState<ToolMode>('select');
  const [viewport, setViewport] = useState<Viewport>({ x: 0, y: 0, zoom: 1 });
  const [timelineZoom, setTimelineZoom] = useState<number>(36);
  const [snapEnabled, setSnapEnabled] = useState<boolean>(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [currentTime, setCurrentTimeState] = useState<number>(3.0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [isLinking, setIsLinking] = useState<boolean>(false);
  const [draftPolygon, setDraftPolygon] = useState<Point[]>([]);
  const [linkSourceCueId, setLinkSourceCueId] = useState<string | null>(null);
  const [marqueeRect, setMarqueeRect] = useState<MarqueeRect | null>(null);

  const [history, setHistory] = useState<EditorSnapshot[]>([
    {
      fixtures: initialDoc.fixtures,
      cues: initialDoc.cues,
      links: initialDoc.links,
    },
  ]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);

  const pushHistory = useCallback(
    (nextFixtures: Fixture[], nextCues: Cue[], nextLinks: CueLink[]) => {
      setHistory((prev) => {
        const sliced = prev.slice(0, historyIndex + 1);
        return [
          ...sliced,
          {
            fixtures: [...nextFixtures],
            cues: [...nextCues],
            links: [...nextLinks],
          },
        ];
      });
      setHistoryIndex((idx) => idx + 1);
    },
    [historyIndex]
  );

  const loadScene = useCallback((preset: ScenePresetId) => {
    const doc = makeInitialDoc(preset);
    setScenePreset(preset);
    setDocumentMeta({
      id: doc.id,
      title: doc.title,
      duration: doc.duration,
      bpm: doc.bpm,
    });
    setFixtures(doc.fixtures);
    setLanes(doc.lanes);
    setCues(doc.cues);
    setLinks(doc.links);
    setSelectedFixtureIds(doc.fixtures[0] ? [doc.fixtures[0].id] : []);
    setSelectedCueIds(doc.cues[0] ? [doc.cues[0].id] : []);
    setViewport({ x: 0, y: 0, zoom: 1 });
    setCurrentTimeState(preset === 'stress' ? 5.0 : 3.0);
    setIsPlaying(false);
    setHistory([{ fixtures: doc.fixtures, cues: doc.cues, links: doc.links }]);
    setHistoryIndex(0);
    setStatusMessage(`Loaded ${doc.title}`);
  }, []);

  // Playback loop
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;
      setCurrentTimeState((prev) => {
        const next = prev + dt;
        return next >= documentMeta.duration ? 0 : next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, documentMeta.duration]);

  const setCurrentTime = useCallback(
    (t: number) => {
      const clamped = Math.max(0, Math.min(documentMeta.duration, t));
      setCurrentTimeState(clamped);
    },
    [documentMeta.duration]
  );

  const togglePlayback = useCallback(() => {
    setIsPlaying((p) => !p);
  }, []);

  const setActiveTool = useCallback((tool: ToolMode) => {
    setActiveToolState(tool);
    if (tool === 'draw-polygon') {
      setIsDrawing(true);
    } else if (tool === 'link') {
      setIsLinking(true);
    }
  }, []);

  const selectFixtures = useCallback((ids: string[], additive = false) => {
    setSelectedFixtureIds((prev) => {
      if (!additive) return ids;
      const set = new Set(prev);
      for (const id of ids) {
        if (set.has(id)) set.delete(id);
        else set.add(id);
      }
      return Array.from(set);
    });
  }, []);

  const selectCues = useCallback((ids: string[], additive = false) => {
    setSelectedCueIds((prev) => {
      if (!additive) return ids;
      const set = new Set(prev);
      for (const id of ids) {
        if (set.has(id)) set.delete(id);
        else set.add(id);
      }
      return Array.from(set);
    });
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedFixtureIds([]);
    setSelectedCueIds([]);
  }, []);

  const addFixture = useCallback(
    (fixture: Fixture) => {
      const nextFixtures = [...fixtures, fixture];
      setFixtures(nextFixtures);
      setSelectedFixtureIds([fixture.id]);
      pushHistory(nextFixtures, cues, links);
    },
    [fixtures, cues, links, pushHistory]
  );

  const updateFixture = useCallback(
    (id: string, patch: Partial<Fixture>) => {
      const nextFixtures = fixtures.map((f) => (f.id === id ? { ...f, ...patch } : f));
      setFixtures(nextFixtures);
      pushHistory(nextFixtures, cues, links);
    },
    [fixtures, cues, links, pushHistory]
  );

  const moveFixtures = useCallback(
    (ids: string[], dx: number, dy: number) => {
      const idSet = new Set(ids);
      const nextFixtures = fixtures.map((f) => {
        if (!idSet.has(f.id) || f.locked) return f;
        return {
          ...f,
          points: f.points.map((p) => ({ x: p.x + dx, y: p.y + dy })),
        };
      });
      setFixtures(nextFixtures);
      pushHistory(nextFixtures, cues, links);
    },
    [fixtures, cues, links, pushHistory]
  );

  const moveFixtureVertex = useCallback(
    (fixtureId: string, vertexIndex: number, nextPoint: Point) => {
      const target = fixtures.find((f) => f.id === fixtureId);
      if (!target || target.locked) return;
      target.points[vertexIndex] = { x: nextPoint.x, y: nextPoint.y };
      const nextFixtures = [...fixtures];
      setFixtures(nextFixtures);
      pushHistory(nextFixtures, cues, links);
    },
    [fixtures, cues, links, pushHistory]
  );

  const addCue = useCallback(
    (cue: Cue): boolean => {
      if (hasLaneOverlap(cues, lanes, cue.laneId, cue.startTime, cue.endTime)) {
        setStatusMessage('Cannot add cue: overlaps another cue on an exclusive lane.');
        return false;
      }
      const nextCues = [...cues, cue];
      setCues(nextCues);
      setSelectedCueIds([cue.id]);
      pushHistory(fixtures, nextCues, links);
      return true;
    },
    [cues, lanes, fixtures, links, pushHistory]
  );

  const updateCue = useCallback(
    (id: string, patch: Partial<Cue>, checkExclusive = false): boolean => {
      const current = cues.find((c) => c.id === id);
      if (!current) return false;
      const candidate: Cue = { ...current, ...patch };

      if (checkExclusive) {
        const overlaps = hasLaneOverlap(
          cues,
          lanes,
          candidate.laneId,
          candidate.startTime,
          candidate.endTime,
          id
        );
        if (overlaps) {
          setStatusMessage('Overlap blocked on exclusive lane.');
          return false;
        }
      }

      const nextCues = cues.map((c) => (c.id === id ? candidate : c));
      setCues(nextCues);
      pushHistory(fixtures, nextCues, links);
      return true;
    },
    [cues, lanes, fixtures, links, pushHistory]
  );

  const moveSelectedCues = useCallback(
    (deltaSeconds: number, clickedCueId: string) => {
      const targetIds = selectedCueIds.includes(clickedCueId) ? selectedCueIds : [clickedCueId];
      let nextCues = cues;

      for (const cueId of targetIds) {
        const cue = nextCues.find((c) => c.id === cueId);
        if (!cue) continue;
        const duration = cue.endTime - cue.startTime;
        const nextStart = Math.max(0, Math.min(documentMeta.duration - duration, cue.startTime + deltaSeconds));
        const nextEnd = nextStart + duration;

        if (hasLaneOverlap(nextCues, lanes, cue.laneId, nextStart, nextEnd, cue.id)) {
          continue;
        }
        nextCues = nextCues.map((c) =>
          c.id === cueId ? { ...c, startTime: nextStart, endTime: nextEnd } : c
        );
      }

      setCues(nextCues);
      pushHistory(fixtures, nextCues, links);
    },
    [selectedCueIds, cues, lanes, documentMeta.duration, fixtures, links, pushHistory]
  );

  const addLink = useCallback(
    (fromCueId: string, toCueId: string): { ok: boolean; reason?: string } => {
      if (links.some((l) => l.fromCueId === fromCueId && l.toCueId === toCueId)) {
        return { ok: false, reason: 'Link already exists.' };
      }
      if (wouldCreateCycle(links, fromCueId, toCueId)) {
        setStatusMessage('Blocked circular cue link.');
        return { ok: false, reason: 'Circular cue link detected.' };
      }
      const nextLink: CueLink = {
        id: `link-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        fromCueId,
        toCueId,
        kind: 'triggers',
      };
      const nextLinks = [...links, nextLink];
      setLinks(nextLinks);
      pushHistory(fixtures, cues, nextLinks);
      setStatusMessage('Created cue trigger link.');
      return { ok: true };
    },
    [links, fixtures, cues, pushHistory]
  );

  const removeLink = useCallback(
    (linkId: string) => {
      const nextLinks = links.filter((l) => l.id !== linkId);
      setLinks(nextLinks);
      pushHistory(fixtures, cues, nextLinks);
    },
    [links, fixtures, cues, pushHistory]
  );

  const deleteSelected = useCallback(() => {
    if (selectedFixtureIds.length > 0) {
      let currentFixtures = fixtures;
      for (const fid of selectedFixtureIds) {
        currentFixtures = currentFixtures.filter((f) => f.id !== fid);
        setFixtures(currentFixtures);
        pushHistory(currentFixtures, cues, links);
      }
      setSelectedFixtureIds([]);
      return;
    }

    if (selectedCueIds.length > 0) {
      let currentCues = cues;
      for (const cid of selectedCueIds) {
        currentCues = currentCues.filter((c) => c.id !== cid);
        setCues(currentCues);
        pushHistory(fixtures, currentCues, links);
      }
      setSelectedCueIds([]);
    }
  }, [selectedFixtureIds, selectedCueIds, fixtures, cues, links, pushHistory]);

  const cancelActiveInteraction = useCallback(() => {
    setDraftPolygon([]);
    setLinkSourceCueId(null);
    setMarqueeRect(null);
    setIsDragging(false);
    setActiveToolState('select');
  }, []);

  const undo = useCallback(() => {
    if (historyIndex <= 0) return;
    const targetIndex = historyIndex - 1;
    const snap = history[targetIndex];
    if (!snap) return;
    setFixtures(snap.fixtures);
    setCues(snap.cues);
    setLinks(snap.links);
    setHistoryIndex(targetIndex);
  }, [history, historyIndex]);

  const redo = useCallback(() => {
    if (historyIndex >= history.length - 1) return;
    const targetIndex = historyIndex + 1;
    const snap = history[targetIndex];
    if (!snap) return;
    setFixtures(snap.fixtures);
    setCues(snap.cues);
    setLinks(snap.links);
    setHistoryIndex(targetIndex);
  }, [history, historyIndex]);

  const value: EditorContextValue = {
    scenePreset,
    documentMeta,
    fixtures,
    lanes,
    cues,
    links,
    selectedFixtureIds,
    selectedCueIds,
    activeTool,
    viewport,
    timelineZoom,
    snapEnabled,
    statusMessage,
    currentTime,
    isPlaying,
    isDragging,
    isDrawing,
    isLinking,
    draftPolygon,
    linkSourceCueId,
    marqueeRect,
    historyIndex,
    historyLength: history.length,
    canUndo: historyIndex > 0,
    canRedo: historyIndex < history.length - 1,
    loadScene,
    setActiveTool,
    setViewport,
    setTimelineZoom,
    setSnapEnabled,
    setCurrentTime,
    togglePlayback,
    setStatusMessage,
    setIsDragging,
    setIsDrawing,
    setIsLinking,
    setDraftPolygon,
    setLinkSourceCueId,
    setMarqueeRect,
    selectFixtures,
    selectCues,
    clearSelection,
    addFixture,
    updateFixture,
    moveFixtures,
    moveFixtureVertex,
    addCue,
    updateCue,
    moveSelectedCues,
    addLink,
    removeLink,
    deleteSelected,
    cancelActiveInteraction,
    undo,
    redo,
  };

  return <EditorContext.Provider value={value}>{children}</EditorContext.Provider>;
};

export function useEditor(): EditorContextValue {
  const ctx = useContext(EditorContext);
  if (!ctx) {
    throw new Error('useEditor must be used inside EditorProvider');
  }
  return ctx;
}
