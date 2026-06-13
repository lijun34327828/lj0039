import type { Request, Response } from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { config } from '../services/config.js';
import {
  createSession,
  addFileToSession,
  getSessionFiles,
  removeFileFromSession,
  deleteSession,
} from '../services/fileService.js';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, config.TEMP_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueName = uuidv4() + path.extname(file.originalname);
    cb(null, uniqueName);
  },
});

export const upload = multer({
  storage,
  limits: {
    fileSize: config.MAX_FILE_SIZE,
    files: config.MAX_FILES,
  },
});

export const uploadFiles = (req: Request, res: Response): void => {
  upload.array('files', config.MAX_FILES)(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        res.status(400).json({
          success: false,
          message: `文件大小超过限制，最大支持 ${config.MAX_FILE_SIZE / 1024 / 1024}MB`,
        });
        return;
      }
      if (err.code === 'LIMIT_FILE_COUNT') {
        res.status(400).json({
          success: false,
          message: `文件数量超过限制，单次最多上传 ${config.MAX_FILES} 个文件`,
        });
        return;
      }
      res.status(500).json({
        success: false,
        message: '文件上传失败',
        error: err.message,
      });
      return;
    }

    const sessionId = req.body.sessionId || createSession().id;
    const files = req.files as Express.Multer.File[];

    if (!files || files.length === 0) {
      res.status(400).json({
        success: false,
        message: '没有选择文件',
      });
      return;
    }

    const uploadedFiles = files.map((file) => {
      return addFileToSession(
        sessionId,
        file.originalname,
        file.filename,
        file.size,
        file.mimetype,
      );
    }).filter(Boolean);

    res.json({
      success: true,
      sessionId,
      files: uploadedFiles,
      message: `成功上传 ${uploadedFiles.length} 个文件`,
    });
  });
};

export const getFiles = (req: Request, res: Response): void => {
  const { sessionId } = req.params;
  const files = getSessionFiles(sessionId);

  res.json({
    success: true,
    files,
  });
};

export const removeFile = (req: Request, res: Response): void => {
  const { sessionId, fileId } = req.params;
  const success = removeFileFromSession(sessionId, fileId);

  if (success) {
    res.json({
      success: true,
      message: '文件已删除',
    });
  } else {
    res.status(404).json({
      success: false,
      message: '文件不存在',
    });
  }
};

export const clearSession = (req: Request, res: Response): void => {
  const { sessionId } = req.params;
  const success = deleteSession(sessionId);

  if (success) {
    res.json({
      success: true,
      message: '会话已清空',
    });
  } else {
    res.status(404).json({
      success: false,
      message: '会话不存在',
    });
  }
};
