import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import archiver from 'archiver';
import { v4 as uuidv4 } from 'uuid';
import type { DownloadRequest } from '../../shared/types.js';
import { config } from '../services/config.js';
import { getSessionFile } from '../services/fileService.js';

export const downloadFiles = async (req: Request, res: Response): Promise<void> => {
  const { sessionId, files } = req.body as DownloadRequest;

  if (!sessionId || !files || files.length === 0) {
    res.status(400).json({
      success: false,
      message: '缺少必要参数',
    });
    return;
  }

  const validFiles = files
    .map((f) => {
      const file = getSessionFile(sessionId, f.id);
      if (!file) return null;
      return {
        ...file,
        newName: f.newName,
      };
    })
    .filter(Boolean) as Array<ReturnType<typeof getSessionFile> & { newName: string }>;

  if (validFiles.length === 0) {
    res.status(400).json({
      success: false,
      message: '没有可下载的文件',
    });
    return;
  }

  const zipName = `renamed_files_${Date.now()}.zip`;
  const zipPath = path.join(config.OUTPUT_DIR, zipName);
  const output = fs.createWriteStream(zipPath);
  const archive = archiver('zip', {
    zlib: { level: 9 },
  });

  output.on('close', () => {
    res.download(zipPath, zipName, (err) => {
      if (err) {
        console.error('Download error:', err);
      }
      fs.unlink(zipPath, () => {});
    });
  });

  archive.on('error', (err) => {
    console.error('Archive error:', err);
    res.status(500).json({
      success: false,
      message: '打包失败',
      error: err.message,
    });
  });

  archive.pipe(output);

  const usedNames = new Set<string>();
  validFiles.forEach((file) => {
    const filePath = path.join(config.TEMP_DIR, file.storedName);
    let finalName = file.newName;

    let counter = 1;
    while (usedNames.has(finalName.toLowerCase())) {
      const extIndex = finalName.lastIndexOf('.');
      if (extIndex > 0) {
        const namePart = finalName.slice(0, extIndex);
        const extPart = finalName.slice(extIndex);
        finalName = `${namePart}(${counter})${extPart}`;
      } else {
        finalName = `${finalName}(${counter})`;
      }
      counter++;
    }
    usedNames.add(finalName.toLowerCase());

    archive.file(filePath, { name: finalName });
  });

  await archive.finalize();
};
