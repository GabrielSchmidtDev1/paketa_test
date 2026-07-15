import { Schema, model, models, Model } from 'mongoose'

export interface CounterDocument {
  _id: string
  seq: number
}

const CounterSchema = new Schema<CounterDocument>(
  {
    _id: { type: String, required: true },
    seq: { type: Number, default: 0 },
  },
  { versionKey: false },
)

export const CounterModel: Model<CounterDocument> =
  (models.Counter as Model<CounterDocument>) ??
  model<CounterDocument>('Counter', CounterSchema)
