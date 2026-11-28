# Stagecraft — Frontend Engineering Challenge

Welcome! **Stagecraft** is an interactive 2D theatrical stage-lighting and cue choreography editor. Lighting designers use it to position beam polygons on a stage floorplan, sequence lighting cues across hardware tracks on a timeline, and wire trigger dependencies between cues.

This repository contains an early working prototype. The layout and visual controls are in place, **but the underlying state architecture grew organically and breaks under real editing workflows.**

---

## Your Mission

**Timebox:** ~4–6 hours. Prioritize clean architecture, rock-solid state invariants, and clear engineering judgment over adding extra chrome or styling polish.

1. **Diagnose** why the current state architecture fails across the workflows below.
2. **Refactor** the state model, interaction/gesture lifecycle, constraint enforcement, and history system so all invariants hold reliably across every view (Canvas, Timeline, Outliner, Inspector, and Keyboard Shortcuts).
3. **Verify** your architecture with automated tests covering the core invariants and tricky edge cases.
4. **Document** your design decisions briefly in your Pull Request description (or in an `ARCHITECTURE.md` file) — covering state topology, gesture state machine, undo/redo design, performance isolation, and trade-offs made within the timebox.

> You are free to keep zero additional dependencies or install any state library you genuinely believe fits the problem (e.g., Zustand, XState, Immer, etc.). We care far more about **how you model state and transitions** than which library you pick.

---

## Getting Started

```bash
npm install
npm run dev
```

Other scripts:

```bash
npm test          # Run Vitest suite
npm run typecheck # TypeScript strict check
npm run build     # Production build
```

---

## Reported Issues & Required Invariants

QA and lighting designers reported the following failures in the prototype. Your refactored architecture must resolve all of them systematically—not with fragile one-off patches.

### 1. Gesture Lifecycle vs. Committed Document State
- **Coalesced drag & slider history:** Dragging a beam polygon, dragging a polygon vertex, sliding intensity, or dragging/resizing a cue span currently floods the undo stack with dozens of entries per gesture. A continuous gesture must produce **at most 1 history entry** on commit—and **0 entries** if the gesture results in no effective change or is cancelled.
- **Clean gesture cancellation (`Escape`):** Pressing `Escape` mid-drag (fixture move, vertex edit, cue move/resize), mid-polygon draw, mid-marquee, or mid-link creation must abort the gesture, leave **zero** partial mutations in the document, push **zero** undo entries, and cleanly return the editor to a consistent idle state.
- **Mutually exclusive interaction states:** Switching tools or triggering shortcuts while a gesture is active must not leave the editor stuck in overlapping modes (e.g., half-drawing while dragging or linking).

### 2. Undo / Redo Integrity & Referential Consistency
- **Immutable history:** Undoing a vertex drag, shape move, cue edit, or deletion must faithfully restore exact prior coordinates and values—later edits must never corrupt earlier history snapshots.
- **Atomic compound operations:**
  - Moving multiple selected fixtures or multiple selected cues must undo/redo as **one atomic step**.
  - Deleting one or more fixtures must atomically remove any cues attached to those fixtures **and** any dependency links referencing those cues (no orphan cues or dangling links). Undoing that deletion must restore the fixtures, their cues, and their links together in a single undo step.
  - Deleting cues must likewise clean up referencing links atomically and restore them on undo.
- **Selection reconciliation:** Undo/redo and deletions must never leave non-existent fixture or cue IDs selected.

### 3. Multi-View Consistency & Inspector Isolation
- **Single source of truth:** Canvas, Timeline, Outliner, and Inspector must stay strictly synchronized after every edit, undo, redo, and scene switch—with no stale mirror state or flicker.
- **No cross-entity form contamination:** Editing a fixture name or cue label in the Inspector and immediately clicking another fixture/cue (or pressing Undo) must never overwrite the wrong entity or lose/misapply buffered text.

### 4. Timeline & Dependency Invariants
- **Exclusive hardware lanes:** Lanes marked `exclusive: true` (lock icon) must **never** contain overlapping cues—whether cues are created, dragged, resized, moved as a multi-selection group, or edited via the Inspector's lane selector or start/end time fields.
  - Dragging or resizing a cue toward a neighbor on an exclusive lane should clamp cleanly rather than overlapping or teleporting unpredictably.
  - Multi-cue drag on an exclusive lane must evaluate the moving group atomically (cues moving together should not falsely collide with their own pre-drag positions).
- **Duration & bounds invariants:** Cues must always satisfy `0 <= startTime`, `endTime <= document.duration`, and `endTime - startTime >= 0.25` (`MIN_CUE_DURATION`) across both timeline resize handles and Inspector numeric inputs. Dragging a handle past the opposite edge must never invert a cue span.
- **Acyclic dependency graph (DAG):** Trigger links (`fromCueId -> toCueId`) must form a strict DAG. Direct **and transitive** cycles (e.g., `A -> B -> C -> A`) must be rejected with clear user feedback.

### 5. Coordinate Spaces & Magnetic Snapping
- **Zoom- & pan-accurate canvas interactions:** Dragging fixtures, dragging individual vertices, drawing polygons, and marquee box selection must remain accurately aligned with the pointer at **any** canvas zoom level (`40%`–`300%`) and pan offset.
- **Zoom-aware snapping & dynamic modifier bypass:**
  - Timeline snapping should activate within a consistent screen-space threshold (~`8px` regardless of `timelineZoom`) rather than a fixed time window.
  - Holding or releasing `Alt` **mid-drag** must dynamically disable/re-enable snapping during the active gesture.

### 6. Focus-Safe Keyboard Shortcuts
- Global hotkeys (`V`, `P`, `L`, `Space`, `Delete`, `Backspace`) must **never** hijack typing when focus is inside an `<input>`, `<textarea>`, `<select>`, or `contentEditable` element.
- `Cmd/Ctrl+Z`, `Cmd/Ctrl+Shift+Z`, and `Escape` should behave predictably and safely.

### 7. Responsiveness Under Load (Stress Scene)
- Switch to **"Festival Finale (Stress: 160 Fixtures / 450+ Cues)"** in the header and press Play (`Space`) or scrub the playhead and drag a fixture.
- Isolate high-frequency playback/scrubbing and transient drag previews so the editor stays smooth without re-rendering unrelated subtrees on every animation frame.

---

## Starter Tests

Run `npm test` to see the baseline test suite in `src/test/editor.test.tsx`. It includes basic smoke tests plus a handful of **failing baseline tests** illustrating several of the defects above.

You should make all baseline tests pass **and** add focused unit/integration tests covering the full set of invariants above (gesture rollback, exclusive lane clamping & multi-drag, cycle detection, zoom-accurate transforms, coalesced/atomic undo-redo, focus-safe hotkeys, etc.).

---

## How to Submit

1. Create a new branch from `main` (e.g. `git checkout -b solution/<your-name>`). Please do not push directly to `main`.
2. Implement your refactoring, fixes, and tests on that branch.
3. Push your branch and **open a Pull Request against `main`**.
4. Include a brief architectural summary in your PR description (or in an `ARCHITECTURE.md` file) covering your state model, gesture lifecycle, invariant enforcement, performance isolation, and any trade-offs made within the timebox.

### Submission Checklist

- All tests pass (`npm test`)
- TypeScript checks pass (`npm run typecheck`)
- Production build succeeds (`npm run build`)
- Pull Request opened against `main` with architectural summary and trade-offs
