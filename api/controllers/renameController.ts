import type { Request, Response } from 'express';
import type { RenamePreviewRequest } from '../../shared/types.js';
import { getSessionFiles } from '../services/fileService.js';
import { applyRenameRules, resolveConflicts } from '../services/renameService.js';

export const previewRename = (req: Request, res: Response): void => {
  const { sessionId, rules, files: fileIds } = req.body as RenamePreviewRequest;

  if (!sessionId || !rules) {
    res.status(400).json({
      success: false,
      message: '缺少必要参数',
    });
    return;
  }

  const allFiles = getSessionFiles(sessionId);
  let targetFiles = allFiles;

  if (fileIds && fileIds.length > 0) {
    targetFiles = allFiles.filter((f) => fileIds.includes(f.id));
  }

  if (targetFiles.length === 0) {
    res.status(400).json({
      success: false,
      message: '没有可处理的文件',
    });
    return;
  }

  const newNames = targetFiles.map((file, index) =>
    applyRenameRules(file.originalName, rules, index),
  );

  const { names: resolvedNames, conflicts } = resolveConflicts(newNames);

  const results = targetFiles.map((file, index) => ({
    id: file.id,
    originalName: file.originalName,
    newName: resolvedNames[index],
    conflict: conflicts[index],
  }));

  res.json({
    success: true,
    results,
  });
};
