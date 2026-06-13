/**
 * local server entry file, for local development
 */
import app from './app.js';
import { config } from './services/config.js';
import { ensureDirectories } from './services/fileService.js';
import { startCleanupTask } from './services/cleanupService.js';

/**
 * start server with port
 */
const PORT = config.PORT;

async function startServer() {
  await ensureDirectories();
  startCleanupTask();

  const server = app.listen(PORT, () => {
    console.log(`File Rename Service ready on port ${PORT}`);
    console.log(`Temporary files will be cleaned every ${config.CLEANUP_INTERVAL_MIN} minutes`);
  });

  process.on('SIGTERM', () => {
    console.log('SIGTERM signal received');
    server.close(() => {
      console.log('Server closed');
      process.exit(0);
    });
  });

  process.on('SIGINT', () => {
    console.log('SIGINT signal received');
    server.close(() => {
      console.log('Server closed');
      process.exit(0);
    });
  });
}

startServer();

export default app;