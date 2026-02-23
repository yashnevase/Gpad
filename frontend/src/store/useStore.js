import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useStore = create(
  persist(
    (set, get) => ({
      // Editor state
      content: '',
      title: 'Untitled',
      language: 'plaintext',
      
      // UI preferences
      theme: 'system',
      fontSize: 14,
      fontFamily: 'monospace',
      wordWrap: true,
      lineNumbers: true,
      minimap: false,
      
      // Actions
      setContent: (content) => set({ content }),
      setTitle: (title) => set({ title }),
      setLanguage: (language) => set({ language }),
      setTheme: (theme) => set({ theme }),
      setFontSize: (fontSize) => set({ fontSize }),
      setFontFamily: (fontFamily) => set({ fontFamily }),
      setWordWrap: (wordWrap) => set({ wordWrap }),
      setLineNumbers: (lineNumbers) => set({ lineNumbers }),
      setMinimap: (minimap) => set({ minimap }),
      
      // Reset document
      resetDocument: () => set({
        content: '',
        title: 'Untitled',
        language: 'plaintext',
      }),
      
      // Get statistics
      getStats: () => {
        const { content } = get();
        const lines = content.split('\n').length;
        const words = content.trim() ? content.trim().split(/\s+/).length : 0;
        const chars = content.length;
        const charsNoSpace = content.replace(/\s/g, '').length;
        return { lines, words, chars, charsNoSpace };
      },
    }),
    {
      name: 'gpad-storage',
      partialize: (state) => ({
        theme: state.theme,
        fontSize: state.fontSize,
        fontFamily: state.fontFamily,
        wordWrap: state.wordWrap,
        lineNumbers: state.lineNumbers,
        minimap: state.minimap,
      }),
    }
  )
);
