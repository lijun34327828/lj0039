import path from 'path';
import { fileURLToPath } from 'url';
import { APP_CONFIG } from '../../shared/constants.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const config = {
  ...APP_CONFIG,
  TEMP_DIR: path.resolve(__dirname, '../../uploads'),
  OUTPUT_DIR: path.resolve(__dirname, '../../output'),
  ALLOWED_CHARS_REGEX: /[\/\\:*?"<>|]/g,
};
