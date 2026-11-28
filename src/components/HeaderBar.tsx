import React from 'react';
import {
  Link2,
  Magnet,
  MousePointer2,
  Pentagon,
  Redo2,
  Sparkles,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useEditor, type ScenePresetId } from '../state/EditorContext';
import type { ToolMode } from '../types/stage';

const TOOLS: { id: ToolMode; label: string; keyHint: string; icon: React.ReactNode }[] = [
  { id: 'select', label: 'Select', keyHint: 'V', icon: <MousePointer2 className="h-3.5 w-3.5" /> },
  { id: 'draw-polygon', label: 'Draw Beam', keyHint: 'P', icon: <Pentagon className="h-3.5 w-3.5" /> },
  { id: 'link', label: 'Link Cue', keyHint: 'L', icon: <Link2 className="h-3.5 w-3.5" /> },
];

export const HeaderBar: React.FC = () => {
  const {
    scenePreset,
    loadScene,
    activeTool,
    setActiveTool,
    canUndo,
    canRedo,
    historyIndex,
    undo,
    redo,
    snapEnabled,
    setSnapEnabled,
    viewport,
    setViewport,
    statusMessage,
  } = useEditor();

  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-zinc-800 bg-zinc-900/95 px-3 select-none">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30">
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-zinc-100">Stagecraft</span>
        </div>

        <div className="h-5 w-px bg-zinc-800" />

        <select
          aria-label="Scene Preset"
          value={scenePreset}
          onChange={(e) => loadScene(e.target.value as ScenePresetId)}
          className="rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-200 focus:border-amber-500 focus:outline-none"
        >
          <option value="opening-act">Act I — Midnight Overture</option>
          <option value="stress">Festival Finale (Stress: 160 Fixtures / 450+ Cues)</option>
        </select>

        <div className="h-5 w-px bg-zinc-800" />

        <div className="flex items-center gap-1 rounded-md bg-zinc-950 p-0.5 ring-1 ring-zinc-800">
          {TOOLS.map((tool) => {
            const active = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => setActiveTool(tool.id)}
                className={`flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40'
                    : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
                }`}
              >
                {tool.icon}
                <span>{tool.label}</span>
                <kbd className="rounded bg-zinc-800 px-1 text-[10px] text-zinc-400">{tool.keyHint}</kbd>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2">
        {statusMessage && (
          <span
            data-testid="status-banner"
            className="max-w-xs truncate rounded bg-zinc-800/80 px-2.5 py-1 text-xs text-amber-300"
          >
            {statusMessage}
          </span>
        )}

        <button
          type="button"
          onClick={() => setSnapEnabled((s) => !s)}
          title="Toggle Magnetic Snap (Hold Alt while dragging to bypass)"
          className={`flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium transition ${
            snapEnabled
              ? 'border-sky-500/40 bg-sky-500/15 text-sky-300'
              : 'border-zinc-700 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Magnet className="h-3.5 w-3.5" />
          <span>Snap</span>
        </button>

        <div className="flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-950 px-1 py-0.5">
          <button
            type="button"
            aria-label="Zoom Out"
            onClick={() => setViewport((v) => ({ ...v, zoom: Math.max(0.4, Number((v.zoom - 0.2).toFixed(2))) }))}
            className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setViewport({ x: 0, y: 0, zoom: 1 })}
            className="min-w-[44px] text-center text-xs tabular-nums text-zinc-300 hover:text-white"
            title="Reset Canvas Zoom"
          >
            {Math.round(viewport.zoom * 100)}%
          </button>
          <button
            type="button"
            aria-label="Zoom In"
            onClick={() => setViewport((v) => ({ ...v, zoom: Math.min(3, Number((v.zoom + 0.2).toFixed(2))) }))}
            className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="h-5 w-px bg-zinc-800" />

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Undo"
            disabled={!canUndo}
            onClick={undo}
            className="flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1 text-xs text-zinc-200 hover:bg-zinc-800 disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
            <span data-testid="history-count" className="tabular-nums text-zinc-400">
              {historyIndex}
            </span>
          </button>
          <button
            type="button"
            aria-label="Redo"
            disabled={!canRedo}
            onClick={redo}
            className="flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1 text-xs text-zinc-200 hover:bg-zinc-800 disabled:opacity-40"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
