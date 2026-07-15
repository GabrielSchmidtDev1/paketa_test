import mongoose from 'mongoose'

export class MongooseConnection {
  async connect(uri: string): Promise<void> {
    await mongoose.connect(uri)
  }

  async disconnect(): Promise<void> {
    await mongoose.disconnect()
  }
}
