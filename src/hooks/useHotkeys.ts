import { useEffect } from 'react';
import { useEditor } from '../state/EditorContext';

export function useHotkeys() {
  const {
    setActiveTool,
    togglePlayback,
    deleteSelected,
    cancelActiveInteraction,
    undo,
    redo,
  } = useEditor();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
        return;
      }

      if (e.key === 'Escape') {
        cancelActiveInteraction();
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        deleteSelected();
        return;
      }

      if (e.key === ' ') {
        e.preventDefault();
        togglePlayback();
        return;
      }

      const lower = e.key.toLowerCase();
      if (lower === 'v') {
        setActiveTool('select');
      } else if (lower === 'p') {
        setActiveTool('draw-polygon');
      } else if (lower === 'l') {
        setActiveTool('link');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setActiveTool, togglePlayback, deleteSelected, cancelActiveInteraction, undo, redo]);
}
