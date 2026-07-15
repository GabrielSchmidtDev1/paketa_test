import { CounterModel } from '../models/CounterModel'

export class MongooseSequenceGenerator {
  async next(sequenceName: string): Promise<number> {
    const counter = await CounterModel.findByIdAndUpdate(
      sequenceName,
      { $inc: { seq: 1 } },
      { new: true, upsert: true },
    ).lean()

    return (counter as { seq: number }).seq
  }
}
