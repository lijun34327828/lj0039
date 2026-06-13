/**
 * This is a API server
 */

import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import {
  uploadFiles,
  getFiles,
  removeFile,
  clearSession,
} from './controllers/uploadController.js'
import { previewRename } from './controllers/renameController.js'
import { downloadFiles } from './controllers/downloadController.js'

// for esm mode
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// load env
dotenv.config()

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ extended: true, limit: '50mb' }))

/**
 * Static files for frontend
 */
app.use(express.static(path.join(__dirname, '../dist')))

/**
 * API Routes
 */
app.post('/api/upload', uploadFiles)
app.get('/api/files/:sessionId', getFiles)
app.delete('/api/file/:sessionId/:fileId', removeFile)
app.delete('/api/session/:sessionId', clearSession)
app.post('/api/rename', previewRename)
app.post('/api/download', downloadFiles)

/**
 * health
 */
app.get('/health', (req: Request, res: Response): void => {
  res.status(200).json({
    success: true,
    message: 'ok',
    timestamp: Date.now(),
  })
})

/**
 * Frontend routes
 */
app.get('*', (req: Request, res: Response) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'))
})

/**
 * error handler middleware
 */
app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Server error:', error)
  res.status(500).json({
    success: false,
    error: 'Server internal error',
    message: error.message,
  })
})

/**
 * 404 handler
 */
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'API not found',
  })
})

export default app
