import express, { Application } from 'express'

import { MenuController } from './controllers/MenuController'
import { errorHandler, notFoundHandler } from './middlewares/errorHandler'
import { buildMenuRouter } from './routes/menu.routes'

export function buildApp(controller: MenuController): Application {
  const app = express()

  app.use(express.json())

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' })
  })

  app.use('/api/v1/menu', buildMenuRouter(controller))

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
