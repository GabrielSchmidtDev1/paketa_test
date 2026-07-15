import {
  DuplicateNameError,
  ParentNotFoundError,
} from '../../Domain/errors/DomainError'
import { MenuItemRepository } from '../../Domain/repositories/MenuItemRepository'

export interface CreateMenuItemInput {
  name: string
  relatedId?: number | null
}

export interface CreateMenuItemOutput {
  id: string
}

export class CreateMenuItem {
  constructor(private readonly repository: MenuItemRepository) {}

  async execute(input: CreateMenuItemInput): Promise<CreateMenuItemOutput> {
    const parentId = input.relatedId ?? null

    if (await this.repository.existsByName(input.name)) {
      throw new DuplicateNameError(input.name)
    }

    if (parentId !== null) {
      const parent = await this.repository.findById(parentId)
      if (parent === null) {
        throw new ParentNotFoundError(parentId)
      }
    }

    const created = await this.repository.create({ name: input.name, parentId })

    return { id: String(created.id) }
  }
}
