import { MenuItemNotFoundError } from '../../Domain/errors/DomainError'
import { MenuItemRepository } from '../../Domain/repositories/MenuItemRepository'
import { collectSubtreeIds } from '../../Domain/services/menuHierarchy'

export class DeleteMenuItem {
  constructor(private readonly repository: MenuItemRepository) {}

  async execute(id: number): Promise<void> {
    const items = await this.repository.findAll()
    const idsToDelete = collectSubtreeIds(items, id)

    if (idsToDelete.length === 0) {
      throw new MenuItemNotFoundError(id)
    }

    await this.repository.deleteByIds(idsToDelete)
  }
}
