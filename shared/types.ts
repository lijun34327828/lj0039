export interface FileItem {
  id: string;
  originalName: string;
  storedName: string;
  size: number;
  type: string;
  previewName: string;
}

export interface RenameRules {
  prefix: {
    enabled: boolean;
    value: string;
  };
  suffix: {
    enabled: boolean;
    value: string;
  };
  sequence: {
    enabled: boolean;
    start: number;
    step: number;
    digits: number;
    position: 'prefix' | 'suffix';
  };
  replace: {
    enabled: boolean;
    find: string;
    replace: string;
    useRegex: boolean;
  };
  extension: {
    enabled: boolean;
    value: string;
  };
}

export interface UploadResponse {
  success: boolean;
  files: FileItem[];
  sessionId: string;
  message?: string;
}

export interface RenamePreviewRequest {
  sessionId: string;
  rules: RenameRules;
  files: string[];
}

export interface RenamePreviewResponse {
  success: boolean;
  results: {
    id: string;
    originalName: string;
    newName: string;
    conflict: boolean;
  }[];
  message?: string;
}

export interface DownloadRequest {
  sessionId: string;
  files: { id: string; newName: string }[];
}

export const defaultRenameRules: RenameRules = {
  prefix: { enabled: false, value: '' },
  suffix: { enabled: false, value: '' },
  sequence: { enabled: false, start: 1, step: 1, digits: 2, position: 'prefix' },
  replace: { enabled: false, find: '', replace: '', useRegex: false },
  extension: { enabled: false, value: '' },
};
