import React from 'react';
import { CueTimeline } from './components/CueTimeline';
import { HeaderBar } from './components/HeaderBar';
import { InspectorPanel } from './components/InspectorPanel';
import { OutlinerPanel } from './components/OutlinerPanel';
import { StageCanvas } from './components/StageCanvas';
import { useHotkeys } from './hooks/useHotkeys';
import { EditorProvider, type ScenePresetId } from './state/EditorContext';

const EditorWorkspace: React.FC = () => {
  useHotkeys();

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-zinc-950 text-zinc-100">
      <HeaderBar />
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <OutlinerPanel />
        <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <StageCanvas />
          <CueTimeline />
        </main>
        <InspectorPanel />
      </div>
    </div>
  );
};

export const App: React.FC<{ initialPreset?: ScenePresetId }> = ({ initialPreset = 'opening-act' }) => {
  return (
    <EditorProvider initialPreset={initialPreset}>
      <EditorWorkspace />
    </EditorProvider>
  );
};

export default App;
