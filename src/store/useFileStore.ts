import { create } from 'zustand';
import type { FileItem, RenameRules } from '@shared/types';
import { defaultRenameRules } from '@shared/types';

interface PreviewResult {
  id: string;
  originalName: string;
  newName: string;
  conflict: boolean;
}

interface FileStore {
  sessionId: string | null;
  files: FileItem[];
  rules: RenameRules;
  previewResults: PreviewResult[];
  isUploading: boolean;
  isProcessing: boolean;
  isDownloading: boolean;
  message: string | null;
  messageType: 'success' | 'error' | 'info' | null;
  dragActive: boolean;

  setSessionId: (id: string | null) => void;
  setFiles: (files: FileItem[]) => void;
  addFiles: (files: FileItem[]) => void;
  removeFile: (fileId: string) => void;
  clearFiles: () => void;
  setRules: (rules: Partial<RenameRules>) => void;
  resetRules: () => void;
  setPreviewResults: (results: PreviewResult[]) => void;
  setIsUploading: (val: boolean) => void;
  setIsProcessing: (val: boolean) => void;
  setIsDownloading: (val: boolean) => void;
  setMessage: (msg: string | null, type?: 'success' | 'error' | 'info') => void;
  setDragActive: (val: boolean) => void;
  getNewNameForFile: (fileId: string) => string;
}

export const useFileStore = create<FileStore>((set, get) => ({
  sessionId: null,
  files: [],
  rules: { ...defaultRenameRules },
  previewResults: [],
  isUploading: false,
  isProcessing: false,
  isDownloading: false,
  message: null,
  messageType: null,
  dragActive: false,

  setSessionId: (id) => set({ sessionId: id }),

  setFiles: (files) => set({ files }),

  addFiles: (newFiles) =>
    set((state) => ({
      files: [...state.files, ...newFiles],
    })),

  removeFile: (fileId) =>
    set((state) => ({
      files: state.files.filter((f) => f.id !== fileId),
      previewResults: state.previewResults.filter((r) => r.id !== fileId),
    })),

  clearFiles: () => set({ files: [], previewResults: [] }),

  setRules: (newRules) =>
    set((state) => ({
      rules: {
        ...state.rules,
        ...newRules,
        prefix: { ...state.rules.prefix, ...newRules.prefix },
        suffix: { ...state.rules.suffix, ...newRules.suffix },
        sequence: { ...state.rules.sequence, ...newRules.sequence },
        replace: { ...state.rules.replace, ...newRules.replace },
        extension: { ...state.rules.extension, ...newRules.extension },
      },
    })),

  resetRules: () => set({ rules: { ...defaultRenameRules }, previewResults: [] }),

  setPreviewResults: (results) => set({ previewResults: results }),

  setIsUploading: (val) => set({ isUploading: val }),

  setIsProcessing: (val) => set({ isProcessing: val }),

  setIsDownloading: (val) => set({ isDownloading: val }),

  setMessage: (msg, type = 'info') => {
    set({ message: msg, messageType: msg ? type : null });
    if (msg) {
      setTimeout(() => {
        set({ message: null, messageType: null });
      }, 4000);
    }
  },

  setDragActive: (val) => set({ dragActive: val }),

  getNewNameForFile: (fileId) => {
    const preview = get().previewResults.find((r) => r.id === fileId);
    const file = get().files.find((f) => f.id === fileId);
    return preview?.newName || file?.previewName || file?.originalName || '';
  },
}));
