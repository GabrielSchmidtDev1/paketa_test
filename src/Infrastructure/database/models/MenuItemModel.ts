import { Schema, model, models, Model } from 'mongoose'

export interface MenuItemDocument {
  itemId: number
  name: string
  parentId: number | null
}

const MenuItemSchema = new Schema<MenuItemDocument>(
  {
    itemId: { type: Number, required: true, unique: true, index: true },
    name: { type: String, required: true, unique: true, trim: true },
    parentId: { type: Number, default: null, index: true },
  },
  { versionKey: false, id: false },
)

export const MenuItemModel: Model<MenuItemDocument> =
  (models.MenuItem as Model<MenuItemDocument>) ??
  model<MenuItemDocument>('MenuItem', MenuItemSchema)
