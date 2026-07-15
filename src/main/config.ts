import 'dotenv/config'

export interface AppConfig {
  port: number
  mongoUri: string
  nodeEnv: string
}

export function loadConfig(): AppConfig {
  return {
    port: Number(process.env.PORT ?? 3000),
    mongoUri: process.env.MONGODB_URI ?? 'mongodb://localhost:27017/menu',
    nodeEnv: process.env.NODE_ENV ?? 'development',
  }
}
