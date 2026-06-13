import fs from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import type { FileItem } from '../../shared/types.js';
import { config } from './config.js';

interface SessionData {
  id: string;
  createdAt: number;
  files: Map<string, FileItem>;
}

const sessions = new Map<string, SessionData>();

export function createSession(): SessionData {
  const sessionId = uuidv4();
  const session: SessionData = {
    id: sessionId,
    createdAt: Date.now(),
    files: new Map(),
  };
  sessions.set(sessionId, session);
  return session;
}

export function getSession(sessionId: string): SessionData | undefined {
  return sessions.get(sessionId);
}

export function deleteSession(sessionId: string): boolean {
  const session = sessions.get(sessionId);
  if (session) {
    session.files.forEach(async (file) => {
      try {
        const filePath = path.join(config.TEMP_DIR, file.storedName);
        await fs.unlink(filePath);
      } catch {
        // ignore
      }
    });
    sessions.delete(sessionId);
    return true;
  }
  return false;
}

export function addFileToSession(
  sessionId: string,
  originalName: string,
  storedName: string,
  size: number,
  type: string,
): FileItem | null {
  const session = sessions.get(sessionId);
  if (!session) return null;

  const fileId = uuidv4();
  const fileItem: FileItem = {
    id: fileId,
    originalName,
    storedName,
    size,
    type,
    previewName: originalName,
  };

  session.files.set(fileId, fileItem);
  return fileItem;
}

export function removeFileFromSession(sessionId: string, fileId: string): boolean {
  const session = sessions.get(sessionId);
  if (!session) return false;

  const file = session.files.get(fileId);
  if (file) {
    try {
      const filePath = path.join(config.TEMP_DIR, file.storedName);
      fs.unlink(filePath).catch(() => {});
    } catch {
      // ignore
    }
    session.files.delete(fileId);
    return true;
  }
  return false;
}

export function getSessionFiles(sessionId: string): FileItem[] {
  const session = sessions.get(sessionId);
  if (!session) return [];
  return Array.from(session.files.values());
}

export function getSessionFile(sessionId: string, fileId: string): FileItem | undefined {
  const session = sessions.get(sessionId);
  if (!session) return undefined;
  return session.files.get(fileId);
}

export async function ensureDirectories(): Promise<void> {
  await fs.mkdir(config.TEMP_DIR, { recursive: true });
  await fs.mkdir(config.OUTPUT_DIR, { recursive: true });
}

export function getExpiredSessions(): string[] {
  const now = Date.now();
  const expireMs = config.FILE_EXPIRE_HOURS * 60 * 60 * 1000;
  const expired: string[] = [];

  sessions.forEach((session, sessionId) => {
    if (now - session.createdAt > expireMs) {
      expired.push(sessionId);
    }
  });

  return expired;
}
