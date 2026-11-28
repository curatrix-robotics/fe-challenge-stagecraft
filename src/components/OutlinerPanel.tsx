import React from 'react';
import { Eye, EyeOff, Link2, Lock, Trash2, Unlock } from 'lucide-react';
import { useEditor } from '../state/EditorContext';

export const OutlinerPanel: React.FC = () => {
  const {
    fixtures,
    cues,
    links,
    currentTime,
    selectedFixtureIds,
    selectFixtures,
    updateFixture,
    removeLink,
  } = useEditor();

  const activeFixtureIds = new Set(
    cues
      .filter((c) => currentTime >= c.startTime && currentTime <= c.endTime)
      .map((c) => c.fixtureId)
  );

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-zinc-800 bg-zinc-900/70 select-none">
      <div className="flex items-center justify-between border-b border-zinc-800 px-3 py-2">
        <span className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
          Stage Fixtures ({fixtures.length})
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-1.5">
        {fixtures.map((fixture) => {
          const selected = selectedFixtureIds.includes(fixture.id);
          const isLit = activeFixtureIds.has(fixture.id);
          return (
            <div
              key={fixture.id}
              data-testid={`outliner-fixture-${fixture.id}`}
              onClick={(e) => selectFixtures([fixture.id], e.shiftKey || e.metaKey)}
              className={`group flex cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-xs transition ${
                selected
                  ? 'bg-amber-500/15 text-amber-200 ring-1 ring-amber-500/40'
                  : 'text-zinc-300 hover:bg-zinc-800/70'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{
                    backgroundColor: fixture.color,
                    boxShadow: isLit ? `0 0 8px ${fixture.color}` : undefined,
                    opacity: isLit ? 1 : 0.4,
                  }}
                />
                <span className={`truncate ${fixture.hidden ? 'line-through opacity-50' : ''}`}>
                  {fixture.name}
                </span>
              </div>

              <div className="flex items-center gap-0.5 opacity-70 group-hover:opacity-100">
                <button
                  type="button"
                  aria-label={`Toggle lock for ${fixture.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    updateFixture(fixture.id, { locked: !fixture.locked });
                  }}
                  className="rounded p-1 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-100"
                >
                  {fixture.locked ? <Lock className="h-3 w-3 text-amber-400" /> : <Unlock className="h-3 w-3" />}
                </button>
                <button
                  type="button"
                  aria-label={`Toggle visibility for ${fixture.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    updateFixture(fixture.id, { hidden: !fixture.hidden });
                  }}
                  className="rounded p-1 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-100"
                >
                  {fixture.hidden ? <EyeOff className="h-3 w-3 text-zinc-500" /> : <Eye className="h-3 w-3" />}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-zinc-800 px-3 py-2">
        <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
          <Link2 className="h-3 w-3" />
          <span>Cue Links ({links.length})</span>
        </div>
        <div className="max-h-36 space-y-1 overflow-y-auto">
          {links.length === 0 ? (
            <p className="text-[11px] text-zinc-500">No trigger links.</p>
          ) : (
            links.map((link) => {
              const fromCue = cues.find((c) => c.id === link.fromCueId);
              const toCue = cues.find((c) => c.id === link.toCueId);
              return (
                <div
                  key={link.id}
                  data-testid={`link-row-${link.id}`}
                  className="flex items-center justify-between gap-1 rounded bg-zinc-950/70 px-2 py-1 text-[11px] text-zinc-300"
                >
                  <span className="truncate">
                    {fromCue ? fromCue.label : link.fromCueId} → {toCue ? toCue.label : link.toCueId}
                  </span>
                  <button
                    type="button"
                    aria-label="Remove Link"
                    onClick={() => removeLink(link.id)}
                    className="shrink-0 rounded p-0.5 text-zinc-500 hover:bg-zinc-800 hover:text-rose-400"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </aside>
  );
};
