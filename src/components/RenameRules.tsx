import { useEffect } from 'react';
import {
  Text,
  Hash,
  Replace,
  FileType,
  ArrowRight,
  RotateCcw,
  RefreshCw,
} from 'lucide-react';
import { useFileStore } from '@/store/useFileStore';
import { Toggle } from './Toggle';
import { previewRename } from '@/utils/api';

export function RenameRules() {
  const {
    sessionId,
    files,
    rules,
    setRules,
    resetRules,
    setPreviewResults,
    setIsProcessing,
    setMessage,
  } = useFileStore();

  const hasFiles = files.length > 0;

  useEffect(() => {
    if (!sessionId || files.length === 0) {
      setPreviewResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsProcessing(true);
      try {
        const response = await previewRename(
          sessionId,
          rules,
          files.map((f) => f.id),
        );
        if (response.success) {
          setPreviewResults(response.results);
        }
      } catch (error) {
        setMessage(error instanceof Error ? error.message : '预览失败', 'error');
      } finally {
        setIsProcessing(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [sessionId, files, rules, setPreviewResults, setIsProcessing, setMessage]);

  const handleApplyPreview = async () => {
    if (!sessionId || files.length === 0) return;

    setIsProcessing(true);
    try {
      const response = await previewRename(
        sessionId,
        rules,
        files.map((f) => f.id),
      );
      if (response.success) {
        setPreviewResults(response.results);
        const conflictCount = response.results.filter((r) => r.conflict).length;
        if (conflictCount > 0) {
          setMessage(
            `检测到 ${conflictCount} 个重名文件，已自动追加序号解决`,
            'info',
          );
        } else {
          setMessage('预览已更新', 'success');
        }
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '预览失败', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-display text-lg font-semibold text-dark-50 flex items-center gap-2">
          <RefreshCw className="w-5 h-5 text-accent-500" />
          命名规则
        </h2>
        <button
          onClick={resetRules}
          className="flex items-center gap-1 text-sm text-dark-100/70 hover:text-accent-400 transition-colors font-mono"
        >
          <RotateCcw className="w-4 h-4" />
          重置
        </button>
      </div>

      <div className="space-y-5">
        {/* Prefix */}
        <div className="p-4 bg-dark-900/50 rounded-lg border border-primary-600/50">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Text className="w-4 h-4 text-accent-400" />
              <span className="font-mono text-sm text-dark-100">添加前缀</span>
            </div>
            <Toggle
              enabled={rules.prefix.enabled}
              onChange={(v) => setRules({ prefix: { ...rules.prefix, enabled: v } })}
            />
          </div>
          <input
            type="text"
            value={rules.prefix.value}
            onChange={(e) => setRules({ prefix: { ...rules.prefix, value: e.target.value, enabled: true } })}
            placeholder="例如: IMG_"
            className="input-field text-sm"
            disabled={!hasFiles}
          />
        </div>

        {/* Suffix */}
        <div className="p-4 bg-dark-900/50 rounded-lg border border-primary-600/50">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Text className="w-4 h-4 text-accent-400" />
              <span className="font-mono text-sm text-dark-100">添加后缀</span>
            </div>
            <Toggle
              enabled={rules.suffix.enabled}
              onChange={(v) => setRules({ suffix: { ...rules.suffix, enabled: v } })}
            />
          </div>
          <input
            type="text"
            value={rules.suffix.value}
            onChange={(e) => setRules({ suffix: { ...rules.suffix, value: e.target.value, enabled: true } })}
            placeholder="例如: _final"
            className="input-field text-sm"
            disabled={!hasFiles}
          />
        </div>

        {/* Sequence */}
        <div className="p-4 bg-dark-900/50 rounded-lg border border-primary-600/50">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Hash className="w-4 h-4 text-accent-400" />
              <span className="font-mono text-sm text-dark-100">序号生成</span>
            </div>
            <Toggle
              enabled={rules.sequence.enabled}
              onChange={(v) => setRules({ sequence: { ...rules.sequence, enabled: v } })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="text-xs text-dark-100/60 font-mono block mb-1">起始值</label>
              <input
                type="number"
                value={rules.sequence.start}
                onChange={(e) => setRules({ sequence: { ...rules.sequence, start: parseInt(e.target.value) || 0, enabled: true } })}
                className="input-field text-sm"
                min="0"
                disabled={!hasFiles}
              />
            </div>
            <div>
              <label className="text-xs text-dark-100/60 font-mono block mb-1">步长</label>
              <input
                type="number"
                value={rules.sequence.step}
                onChange={(e) => setRules({ sequence: { ...rules.sequence, step: parseInt(e.target.value) || 1, enabled: true } })}
                className="input-field text-sm"
                min="1"
                disabled={!hasFiles}
              />
            </div>
            <div>
              <label className="text-xs text-dark-100/60 font-mono block mb-1">位数</label>
              <input
                type="number"
                value={rules.sequence.digits}
                onChange={(e) => setRules({ sequence: { ...rules.sequence, digits: Math.min(10, Math.max(1, parseInt(e.target.value) || 1)), enabled: true } })}
                className="input-field text-sm"
                min="1"
                max="10"
                disabled={!hasFiles}
              />
            </div>
            <div>
              <label className="text-xs text-dark-100/60 font-mono block mb-1">位置</label>
              <select
                value={rules.sequence.position}
                onChange={(e) => setRules({ sequence: { ...rules.sequence, position: e.target.value as 'prefix' | 'suffix', enabled: true } })}
                className="input-field text-sm"
                disabled={!hasFiles}
              >
                <option value="prefix">前缀</option>
                <option value="suffix">后缀</option>
              </select>
            </div>
          </div>
        </div>

        {/* Replace */}
        <div className="p-4 bg-dark-900/50 rounded-lg border border-primary-600/50">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Replace className="w-4 h-4 text-accent-400" />
              <span className="font-mono text-sm text-dark-100">关键词替换</span>
            </div>
            <Toggle
              enabled={rules.replace.enabled}
              onChange={(v) => setRules({ replace: { ...rules.replace, enabled: v } })}
            />
          </div>
          <div className="flex items-center gap-2 mb-3">
            <input
              type="text"
              value={rules.replace.find}
              onChange={(e) => setRules({ replace: { ...rules.replace, find: e.target.value, enabled: true } })}
              placeholder="查找"
              className="input-field text-sm flex-1"
              disabled={!hasFiles}
            />
            <ArrowRight className="w-4 h-4 text-accent-500 flex-shrink-0" />
            <input
              type="text"
              value={rules.replace.replace}
              onChange={(e) => setRules({ replace: { ...rules.replace, replace: e.target.value, enabled: true } })}
              placeholder="替换为"
              className="input-field text-sm flex-1"
              disabled={!hasFiles}
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="useRegex"
              checked={rules.replace.useRegex}
              onChange={(e) => setRules({ replace: { ...rules.replace, useRegex: e.target.checked, enabled: true } })}
              className="w-4 h-4 rounded border-primary-500 bg-dark-800 text-accent-500 focus:ring-accent-500"
              disabled={!hasFiles}
            />
            <label htmlFor="useRegex" className="text-xs text-dark-100/60 font-mono">
              使用正则表达式
            </label>
          </div>
        </div>

        {/* Extension */}
        <div className="p-4 bg-dark-900/50 rounded-lg border border-primary-600/50">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <FileType className="w-4 h-4 text-accent-400" />
              <span className="font-mono text-sm text-dark-100">统一扩展名</span>
            </div>
            <Toggle
              enabled={rules.extension.enabled}
              onChange={(v) => setRules({ extension: { ...rules.extension, enabled: v } })}
            />
          </div>
          <input
            type="text"
            value={rules.extension.value}
            onChange={(e) => setRules({ extension: { ...rules.extension, value: e.target.value, enabled: true } })}
            placeholder="例如: jpg"
            className="input-field text-sm"
            disabled={!hasFiles}
          />
        </div>
      </div>

      <button
        onClick={handleApplyPreview}
        disabled={!hasFiles}
        className="w-full btn-primary mt-5 flex items-center justify-center gap-2"
      >
        <RefreshCw className="w-4 h-4" />
        应用预览
      </button>
    </div>
  );
}
