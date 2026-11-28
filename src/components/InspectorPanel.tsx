import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useEditor } from '../state/EditorContext';

export const InspectorPanel: React.FC = () => {
  const {
    fixtures,
    lanes,
    cues,
    links,
    selectedFixtureIds,
    selectedCueIds,
    updateFixture,
    updateCue,
    deleteSelected,
    removeLink,
  } = useEditor();

  const selectedFixture =
    selectedFixtureIds.length === 1
      ? fixtures.find((f) => f.id === selectedFixtureIds[0]) ?? null
      : null;

  const selectedCue =
    selectedCueIds.length === 1 ? cues.find((c) => c.id === selectedCueIds[0]) ?? null : null;

  const [fixtureNameDraft, setFixtureNameDraft] = useState(selectedFixture?.name ?? '');
  const [cueLabelDraft, setCueLabelDraft] = useState(selectedCue?.label ?? '');

  useEffect(() => {
    if (selectedFixture) {
      setFixtureNameDraft(selectedFixture.name);
    }
  }, [selectedFixture?.id]);

  useEffect(() => {
    if (selectedCue) {
      setCueLabelDraft(selectedCue.label);
    }
  }, [selectedCue?.id]);

  const commitFixtureName = () => {
    if (!selectedFixture) return;
    if (fixtureNameDraft !== selectedFixture.name) {
      updateFixture(selectedFixture.id, { name: fixtureNameDraft });
    }
  };

  const commitCueLabel = () => {
    if (!selectedCue) return;
    if (cueLabelDraft !== selectedCue.label) {
      updateCue(selectedCue.id, { label: cueLabelDraft }, false);
    }
  };

  const relatedLinks = selectedCue
    ? links.filter((l) => l.fromCueId === selectedCue.id || l.toCueId === selectedCue.id)
    : [];

  return (
    <aside className="flex w-72 shrink-0 flex-col border-l border-zinc-800 bg-zinc-900/70">
      <div className="flex items-center justify-between border-b border-zinc-800 px-3 py-2">
        <span className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
          Inspector
        </span>
        {(selectedFixtureIds.length > 0 || selectedCueIds.length > 0) && (
          <button
            type="button"
            onClick={deleteSelected}
            className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-rose-400 hover:bg-rose-500/15"
          >
            <Trash2 className="h-3 w-3" />
            <span>Delete</span>
          </button>
        )}
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-3 text-xs">
        {/* Fixture section */}
        <section>
          <h3 className="mb-2 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
            Selected Fixture
          </h3>
          {selectedFixtureIds.length > 1 ? (
            <p className="rounded border border-zinc-800 bg-zinc-950 p-2.5 text-zinc-400">
              {selectedFixtureIds.length} fixtures selected.
            </p>
          ) : selectedFixture ? (
            <div className="space-y-3 rounded-md border border-zinc-800 bg-zinc-950/70 p-3">
              <div>
                <label
                  htmlFor="fixture-name-input"
                  className="mb-1 block text-[11px] text-zinc-400"
                >
                  Fixture Name
                </label>
                <input
                  id="fixture-name-input"
                  data-testid="fixture-name-input"
                  type="text"
                  value={fixtureNameDraft}
                  onChange={(e) => setFixtureNameDraft(e.target.value)}
                  onBlur={commitFixtureName}
                  className="w-full rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-xs text-zinc-100 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] text-zinc-400">Gel Color</label>
                  <input
                    type="color"
                    value={selectedFixture.color}
                    onChange={(e) => updateFixture(selectedFixture.id, { color: e.target.value })}
                    className="h-7 w-full cursor-pointer rounded border border-zinc-700 bg-zinc-900 p-0.5"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-zinc-400">Kind</label>
                  <select
                    value={selectedFixture.kind}
                    onChange={(e) =>
                      updateFixture(selectedFixture.id, {
                        kind: e.target.value as typeof selectedFixture.kind,
                      })
                    }
                    className="h-7 w-full rounded border border-zinc-700 bg-zinc-900 px-1.5 text-xs text-zinc-200"
                  >
                    <option value="beam">Beam</option>
                    <option value="spot">Spot</option>
                    <option value="wash">Wash</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between text-[11px] text-zinc-400">
                  <label htmlFor="fixture-intensity-slider">Base Intensity</label>
                  <span className="tabular-nums text-zinc-200">{selectedFixture.intensity}%</span>
                </div>
                <input
                  id="fixture-intensity-slider"
                  data-testid="fixture-intensity-slider"
                  type="range"
                  min={0}
                  max={100}
                  value={selectedFixture.intensity}
                  onChange={(e) =>
                    updateFixture(selectedFixture.id, { intensity: Number(e.target.value) })
                  }
                  className="w-full accent-amber-400"
                />
              </div>

              <div className="text-[11px] text-zinc-500">
                Vertices: {selectedFixture.points.length}
              </div>
            </div>
          ) : (
            <p className="text-zinc-500">No fixture selected.</p>
          )}
        </section>

        {/* Cue section */}
        <section>
          <h3 className="mb-2 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
            Selected Cue
          </h3>
          {selectedCueIds.length > 1 ? (
            <p className="rounded border border-zinc-800 bg-zinc-950 p-2.5 text-zinc-400">
              {selectedCueIds.length} cues selected.
            </p>
          ) : selectedCue ? (
            <div className="space-y-3 rounded-md border border-zinc-800 bg-zinc-950/70 p-3">
              <div>
                <label htmlFor="cue-label-input" className="mb-1 block text-[11px] text-zinc-400">
                  Cue Label
                </label>
                <input
                  id="cue-label-input"
                  data-testid="cue-label-input"
                  type="text"
                  value={cueLabelDraft}
                  onChange={(e) => setCueLabelDraft(e.target.value)}
                  onBlur={commitCueLabel}
                  className="w-full rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-xs text-zinc-100 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="cue-lane-select" className="mb-1 block text-[11px] text-zinc-400">
                  Hardware Lane
                </label>
                <select
                  id="cue-lane-select"
                  data-testid="cue-lane-select"
                  value={selectedCue.laneId}
                  onChange={(e) => updateCue(selectedCue.id, { laneId: e.target.value }, false)}
                  className="w-full rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-xs text-zinc-200"
                >
                  {lanes.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} {l.exclusive ? '(Exclusive)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="cue-start-input" className="mb-1 block text-[11px] text-zinc-400">
                    Start (s)
                  </label>
                  <input
                    id="cue-start-input"
                    data-testid="cue-start-input"
                    type="number"
                    step="0.25"
                    value={selectedCue.startTime}
                    onChange={(e) =>
                      updateCue(selectedCue.id, { startTime: Number(e.target.value) }, false)
                    }
                    className="w-full rounded border border-zinc-700 bg-zinc-900 px-2 py-1 font-mono text-xs text-zinc-100"
                  />
                </div>
                <div>
                  <label htmlFor="cue-end-input" className="mb-1 block text-[11px] text-zinc-400">
                    End (s)
                  </label>
                  <input
                    id="cue-end-input"
                    data-testid="cue-end-input"
                    type="number"
                    step="0.25"
                    value={selectedCue.endTime}
                    onChange={(e) =>
                      updateCue(selectedCue.id, { endTime: Number(e.target.value) }, false)
                    }
                    className="w-full rounded border border-zinc-700 bg-zinc-900 px-2 py-1 font-mono text-xs text-zinc-100"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between text-[11px] text-zinc-400">
                  <span>Cue Intensity</span>
                  <span className="tabular-nums text-zinc-200">{selectedCue.targetIntensity}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={selectedCue.targetIntensity}
                  onChange={(e) =>
                    updateCue(
                      selectedCue.id,
                      { targetIntensity: Number(e.target.value) },
                      false
                    )
                  }
                  className="w-full accent-amber-400"
                />
              </div>

              {relatedLinks.length > 0 && (
                <div className="border-t border-zinc-800 pt-2">
                  <div className="mb-1 text-[11px] text-zinc-400">Trigger Links</div>
                  <div className="space-y-1">
                    {relatedLinks.map((link) => (
                      <div
                        key={link.id}
                        className="flex items-center justify-between rounded bg-zinc-900 px-2 py-1 text-[11px]"
                      >
                        <span className="truncate text-zinc-300">
                          {link.fromCueId} → {link.toCueId}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeLink(link.id)}
                          className="text-zinc-500 hover:text-rose-400"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-zinc-500">No cue selected.</p>
          )}
        </section>
      </div>
    </aside>
  );
};
