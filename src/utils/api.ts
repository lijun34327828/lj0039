import type {
  UploadResponse,
  RenameRules,
  RenamePreviewRequest,
  RenamePreviewResponse,
  DownloadRequest,
} from '@shared/types';

export async function uploadFiles(
  files: FileList,
  sessionId: string | null,
  onProgress?: (loaded: number, total: number) => void,
): Promise<UploadResponse> {
  const formData = new FormData();

  if (sessionId) {
    formData.append('sessionId', sessionId);
  }

  Array.from(files).forEach((file) => {
    formData.append('files', file, file.name);
  });

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(e.loaded, e.total);
      }
    });

    xhr.addEventListener('load', () => {
      try {
        const response = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(response);
        } else {
          reject(new Error(response.message || 'Upload failed'));
        }
      } catch (e) {
        reject(new Error('Invalid response'));
      }
    });

    xhr.addEventListener('error', () => {
      reject(new Error('Network error'));
    });

    xhr.open('POST', '/api/upload');
    xhr.send(formData);
  });
}

export async function previewRename(
  sessionId: string,
  rules: RenameRules,
  fileIds: string[],
): Promise<RenamePreviewResponse> {
  const body: RenamePreviewRequest = {
    sessionId,
    rules,
    files: fileIds,
  };

  const response = await fetch('/api/rename', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Preview failed');
  }

  return data;
}

export async function downloadFiles(
  sessionId: string,
  files: { id: string; newName: string }[],
): Promise<void> {
  const body: DownloadRequest = {
    sessionId,
    files,
  };

  const response = await fetch('/api/download', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.message || 'Download failed');
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const contentDisposition = response.headers.get('Content-Disposition');
  const filename = contentDisposition
    ? contentDisposition.split('filename=')[1]?.replace(/"/g, '') || 'renamed_files.zip'
    : 'renamed_files.zip';
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
}

export async function removeFile(sessionId: string, fileId: string): Promise<void> {
  const response = await fetch(`/api/file/${sessionId}/${fileId}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.message || 'Remove failed');
  }
}

export async function clearSession(sessionId: string): Promise<void> {
  const response = await fetch(`/api/session/${sessionId}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.message || 'Clear failed');
  }
}
