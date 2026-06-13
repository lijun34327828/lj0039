import {
  File,
  FileImage,
  FileVideo,
  FileAudio,
  FileText,
  FileCode,
  FileArchive,
  Table2,
  X,
  AlertTriangle,
  Trash2,
  Loader2,
  Download,
} from 'lucide-react';
import { useFileStore } from '@/store/useFileStore';
import { formatFileSize, getFileIcon } from '@/utils/formatFileSize';
import { removeFile, clearSession, downloadFiles } from '@/utils/api';

const iconComponents: Record<string, React.ElementType> = {
  file: File,
  image: FileImage,
  video: FileVideo,
  audio: FileAudio,
  'file-text': FileText,
  code: FileCode,
  archive: FileArchive,
  table: Table2,
};

export function FileList() {
  const {
    sessionId,
    files,
    previewResults,
    isProcessing,
    isDownloading,
    removeFile: removeFileFromStore,
    clearFiles,
    setMessage,
    setIsDownloading,
    getNewNameForFile,
  } = useFileStore();

  const handleRemoveFile = async (fileId: string) => {
    if (!sessionId) return;

    try {
      await removeFile(sessionId, fileId);
      removeFileFromStore(fileId);
      setMessage('文件已删除', 'success');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '删除失败', 'error');
    }
  };

  const handleClearAll = async () => {
    if (!sessionId) return;

    try {
      await clearSession(sessionId);
      clearFiles();
      setMessage('已清空所有文件', 'success');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '清空失败', 'error');
    }
  };

  const handleDownload = async () => {
    if (!sessionId || files.length === 0) return;

    setIsDownloading(true);
    try {
      const downloadData = files.map((file) => ({
        id: file.id,
        newName: getNewNameForFile(file.id),
      }));

      await downloadFiles(sessionId, downloadData);
      setMessage(`成功打包下载 ${files.length} 个文件`, 'success');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '下载失败', 'error');
    } finally {
      setIsDownloading(false);
    }
  };

  if (files.length === 0) {
    return (
      <div className="card p-8 h-full flex flex-col items-center justify-center text-center">
        <div className="p-6 rounded-full bg-primary-700/50 mb-4">
          <File className="w-12 h-12 text-primary-400" />
        </div>
        <h3 className="font-display text-lg font-semibold text-dark-100 mb-2">
          暂无文件
        </h3>
        <p className="text-dark-100/50 font-mono text-sm max-w-xs">
          上传文件后，在这里查看原始文件名和预览重命名效果
        </p>
      </div>
    );
  }

  const conflictCount = previewResults.filter((r) => r.conflict).length;

  return (
    <div className="card h-full flex flex-col">
      <div className="p-4 border-b border-primary-500 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h2 className="font-display text-lg font-semibold text-dark-50 flex items-center gap-2">
            <File className="w-5 h-5 text-accent-500" />
            文件列表
            <span className="text-sm font-mono text-accent-400 bg-accent-500/10 px-2 py-0.5 rounded">
              {files.length}
            </span>
          </h2>
          {conflictCount > 0 && (
            <div className="flex items-center gap-1 text-yellow-400 text-xs font-mono">
              <AlertTriangle className="w-3 h-3" />
              <span>{conflictCount} 个重名已自动处理</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleClearAll}
            className="flex items-center gap-1 text-sm text-red-400 hover:text-red-300 transition-colors font-mono"
          >
            <Trash2 className="w-4 h-4" />
            清空
          </button>
          <button
            onClick={handleDownload}
            disabled={isProcessing || isDownloading}
            className="btn-primary flex items-center gap-2 text-sm py-1.5"
          >
            {isDownloading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            打包下载
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto scrollbar-thin">
        <table className="w-full">
          <thead className="sticky top-0 bg-dark-800/95 backdrop-blur-sm z-10">
            <tr className="text-left text-xs text-dark-100/60 font-mono uppercase tracking-wider">
              <th className="px-4 py-3 font-medium">类型</th>
              <th className="px-4 py-3 font-medium">原始文件名</th>
              <th className="px-4 py-3 font-medium">
                <span className="flex items-center gap-1">
                  新文件名
                  {isProcessing && (
                    <Loader2 className="w-3 h-3 animate-spin text-accent-400" />
                  )}
                </span>
              </th>
              <th className="px-4 py-3 font-medium text-right">大小</th>
              <th className="px-4 py-3 w-12"></th>
            </tr>
          </thead>
          <tbody>
            {files.map((file, index) => {
              const iconName = getFileIcon(file.type, file.originalName);
              const IconComponent = iconComponents[iconName] || File;
              const preview = previewResults.find((r) => r.id === file.id);
              const newName = getNewNameForFile(file.id);

              return (
                <tr
                  key={file.id}
                  className={`
                    border-t border-primary-600/30 transition-colors
                    hover:bg-primary-700/30 animate-fade-in
                    ${index % 2 === 0 ? 'bg-dark-900/30' : ''}
                  `}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <td className="px-4 py-3">
                    <IconComponent className="w-5 h-5 text-accent-400" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm text-dark-100/70 truncate max-w-xs">
                        {file.originalName}
                      </span>
                      {preview?.conflict && (
                        <span title="重名已自动处理">
                          <AlertTriangle className="w-3.5 h-3.5 text-yellow-400 flex-shrink-0" />
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`
                        font-mono text-sm font-medium truncate max-w-xs block
                        ${preview ? 'text-accent-400 animate-count-up' : 'text-dark-100/50'}
                      `}
                    >
                      {newName}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="font-mono text-xs text-dark-100/50">
                      {formatFileSize(file.size)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleRemoveFile(file.id)}
                      className="p-1.5 rounded hover:bg-red-900/50 text-dark-100/40 hover:text-red-400 transition-colors"
                      title="删除文件"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
