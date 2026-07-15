import { MenuItem, NewMenuItem } from '../../../Domain/entities/MenuItem'
import { DuplicateNameError } from '../../../Domain/errors/DomainError'
import { MenuItemRepository } from '../../../Domain/repositories/MenuItemRepository'
import { MenuItemDocument, MenuItemModel } from '../models/MenuItemModel'
import { MongooseSequenceGenerator } from '../sequence/MongooseSequenceGenerator'

const MENU_ITEM_SEQUENCE = 'menu_item'
const DUPLICATE_KEY_ERROR = 11000

function isDuplicateKeyError(
  error: unknown,
): error is { code: number; keyPattern?: Record<string, unknown> } {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code: unknown }).code === DUPLICATE_KEY_ERROR
  )
}

export class MongooseMenuItemRepository implements MenuItemRepository {
  constructor(
    private readonly sequence: MongooseSequenceGenerator = new MongooseSequenceGenerator(),
  ) {}

  async create(data: NewMenuItem): Promise<MenuItem> {
    const itemId = await this.sequence.next(MENU_ITEM_SEQUENCE)

    try {
      const created = await MenuItemModel.create({
        itemId,
        name: data.name,
        parentId: data.parentId,
      })
      return this.toDomain(created)
    } catch (error) {
      if (isDuplicateKeyError(error) && error.keyPattern?.name !== undefined) {
        throw new DuplicateNameError(data.name)
      }
      throw error
    }
  }

  async findAll(): Promise<MenuItem[]> {
    const docs = await MenuItemModel.find().lean()
    return docs.map(doc => this.toDomain(doc))
  }

  async findById(id: number): Promise<MenuItem | null> {
    const doc = await MenuItemModel.findOne({ itemId: id }).lean()
    return doc ? this.toDomain(doc) : null
  }

  async existsByName(name: string): Promise<boolean> {
    const found = await MenuItemModel.exists({ name })
    return found !== null
  }

  async deleteByIds(ids: number[]): Promise<number> {
    const result = await MenuItemModel.deleteMany({ itemId: { $in: ids } })
    return result.deletedCount ?? 0
  }

  private toDomain(doc: MenuItemDocument): MenuItem {
    return { id: doc.itemId, name: doc.name, parentId: doc.parentId }
  }
}
