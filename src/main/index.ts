import { Server } from 'http'

import { MongooseConnection } from '../Infrastructure/database/MongooseConnection'
import { buildApplication } from './container'
import { loadConfig } from './config'

async function bootstrap(): Promise<void> {
  const config = loadConfig()
  const connection = new MongooseConnection()

  await connection.connect(config.mongoUri)
  console.info('[db] conectado ao MongoDB')

  const app = buildApplication()
  const server: Server = app.listen(config.port, () => {
    console.info(`[http] servidor ouvindo na porta ${config.port}`)
  })

  const shutdown = async (signal: string): Promise<void> => {
    console.info(`[app] recebido ${signal}, encerrando...`)
    server.close()
    await connection.disconnect()
    process.exit(0)
  }

  process.on('SIGINT', () => void shutdown('SIGINT'))
  process.on('SIGTERM', () => void shutdown('SIGTERM'))
}

bootstrap().catch((error: unknown) => {
  console.error('[app] falha ao iniciar', error)
  process.exit(1)
})
