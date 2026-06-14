import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import authRoutes from './routes/auth.js'
import stationsRoutes from './routes/stations.js'
import earthquakesRoutes from './routes/earthquakes.js'
import faultsRoutes from './routes/faults.js'
import warningsRoutes from './routes/warnings.js'
import historyRoutes from './routes/history.js'
import usersRoutes from './routes/users.js'
import reportsRoutes from './routes/reports.js'
import { loggerMiddleware, errorHandler } from './middleware/auth.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config()

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))
app.use(loggerMiddleware)

app.use('/api/auth', authRoutes)
app.use('/api/stations', stationsRoutes)
app.use('/api/earthquakes', earthquakesRoutes)
app.use('/api/faults', faultsRoutes)
app.use('/api/warnings', warningsRoutes)
app.use('/api/history', historyRoutes)
app.use('/api/users', usersRoutes)
app.use('/api/reports', reportsRoutes)

app.use(
  '/api/health',
  (req: Request, res: Response): void => {
    res.status(200).json({
      success: true,
      message: '地震监测预警平台 API 服务运行正常',
      timestamp: new Date().toISOString(),
    })
  },
)

app.use(errorHandler)

app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'API not found',
    path: req.url,
  })
})

export default app
