import { MenuNode } from '../../Domain/entities/MenuItem'
import { MenuItemRepository } from '../../Domain/repositories/MenuItemRepository'
import { buildMenuTree } from '../../Domain/services/menuHierarchy'

export class GetMenu {
  constructor(private readonly repository: MenuItemRepository) {}

  async execute(): Promise<MenuNode[]> {
    const items = await this.repository.findAll()
    return buildMenuTree(items)
  }
}
