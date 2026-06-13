import { useRef, useState, useCallback } from 'react';
import { Upload, FileWarning, Loader2 } from 'lucide-react';
import { useFileStore } from '@/store/useFileStore';
import { uploadFiles } from '@/utils/api';
import { APP_CONFIG } from '@shared/constants.js';

export function FileUpload() {
  const {
    sessionId,
    isUploading,
    dragActive,
    setSessionId,
    addFiles,
    setIsUploading,
    setMessage,
    setDragActive,
  } = useFileStore();

  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) return;

      if (files.length > APP_CONFIG.MAX_FILES) {
        setMessage(
          `单次最多上传 ${APP_CONFIG.MAX_FILES} 个文件，已选择 ${files.length} 个`,
          'error',
        );
        return;
      }

      setIsUploading(true);
      setUploadProgress(0);

      try {
        const response = await uploadFiles(files, sessionId, (loaded, total) => {
          setUploadProgress(Math.round((loaded / total) * 100));
        });

        if (response.success) {
          setSessionId(response.sessionId);
          addFiles(response.files);
          setMessage(
            `成功上传 ${response.files.length} 个文件${response.message ? `: ${response.message}` : ''}`,
            'success',
          );
        }
      } catch (error) {
        setMessage(error instanceof Error ? error.message : '上传失败', 'error');
      } finally {
        setIsUploading(false);
        setUploadProgress(0);
      }
    },
    [sessionId, setSessionId, addFiles, setIsUploading, setMessage],
  );

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  }, [setDragActive]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  }, [setDragActive]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles, setDragActive],
  );

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="mb-6">
      <div
        onClick={handleClick}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-xl p-8 cursor-pointer
          transition-all duration-300 text-center
          ${dragActive
            ? 'border-accent-500 bg-accent-500/10 animate-pulse-border scale-[1.01]'
            : 'border-primary-500 hover:border-accent-500/70 hover:bg-primary-700/30'
          }
          ${isUploading ? 'pointer-events-none opacity-70' : ''}
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={handleInputChange}
          disabled={isUploading}
        />

        <div className="flex flex-col items-center gap-4">
          {isUploading ? (
            <>
              <Loader2 className="w-12 h-12 text-accent-500 animate-spin" />
              <div className="w-full max-w-md">
                <div className="flex justify-between mb-2">
                  <span className="text-dark-100 font-mono text-sm">上传中...</span>
                  <span className="text-accent-400 font-mono font-semibold">{uploadProgress}%</span>
                </div>
                <div className="h-2 bg-dark-900 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-accent-500 to-accent-400 transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div className={`p-4 rounded-full ${dragActive ? 'bg-accent-500/20' : 'bg-primary-700/50'}`}>
                <Upload className={`w-10 h-10 ${dragActive ? 'text-accent-500' : 'text-accent-400'}`} />
              </div>
              <div>
                <p className="font-display text-xl font-semibold text-dark-50 mb-2">
                  {dragActive ? '释放以上传文件' : '拖拽文件到此处'}
                </p>
                <p className="text-dark-100/70 font-mono text-sm">
                  或 <span className="text-accent-400 hover:text-accent-300">点击选择文件</span>
                </p>
                <div className="flex items-center justify-center gap-2 mt-3 text-dark-100/50 text-xs font-mono">
                  <FileWarning className="w-3 h-3" />
                  <span>单次最多 {APP_CONFIG.MAX_FILES} 个文件，单文件最大 {APP_CONFIG.MAX_FILE_SIZE / 1024 / 1024}MB</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
