import fs from 'fs/promises';
import path from 'path';
import { config } from './config.js';
import { getExpiredSessions, deleteSession } from './fileService.js';

async function cleanupOrphanedFiles(): Promise<void> {
  const now = Date.now();
  const expireMs = config.FILE_EXPIRE_HOURS * 60 * 60 * 1000;

  try {
    const uploadFiles = await fs.readdir(config.TEMP_DIR);
    for (const file of uploadFiles) {
      const filePath = path.join(config.TEMP_DIR, file);
      const stat = await fs.stat(filePath);
      if (now - stat.mtimeMs > expireMs) {
        await fs.unlink(filePath);
      }
    }

    const outputFiles = await fs.readdir(config.OUTPUT_DIR);
    for (const file of outputFiles) {
      const filePath = path.join(config.OUTPUT_DIR, file);
      const stat = await fs.stat(filePath);
      if (now - stat.mtimeMs > expireMs) {
        await fs.unlink(filePath);
      }
    }
  } catch (error) {
    console.error('Cleanup error:', error);
  }
}

export function startCleanupTask(): void {
  const intervalMs = config.CLEANUP_INTERVAL_MIN * 60 * 1000;

  console.log(`[Cleanup] Task started, running every ${config.CLEANUP_INTERVAL_MIN} minutes`);

  setInterval(async () => {
    console.log('[Cleanup] Running cleanup task...');

    const expiredSessions = getExpiredSessions();
    console.log(`[Cleanup] Found ${expiredSessions.length} expired sessions`);

    expiredSessions.forEach((sessionId) => {
      deleteSession(sessionId);
    });

    await cleanupOrphanedFiles();

    console.log('[Cleanup] Task completed');
  }, intervalMs);
}
