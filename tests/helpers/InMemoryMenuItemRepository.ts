import { MenuItem, NewMenuItem } from '../../src/Domain/entities/MenuItem'
import { MenuItemRepository } from '../../src/Domain/repositories/MenuItemRepository'

export class InMemoryMenuItemRepository implements MenuItemRepository {
  private items: MenuItem[] = []
  private nextId = 1

  async create(data: NewMenuItem): Promise<MenuItem> {
    const item: MenuItem = { id: this.nextId++, ...data }
    this.items.push(item)
    return { ...item }
  }

  async findAll(): Promise<MenuItem[]> {
    return this.items.map(item => ({ ...item }))
  }

  async findById(id: number): Promise<MenuItem | null> {
    const found = this.items.find(item => item.id === id)
    return found ? { ...found } : null
  }

  async existsByName(name: string): Promise<boolean> {
    return this.items.some(item => item.name === name)
  }

  async deleteByIds(ids: number[]): Promise<number> {
    const set = new Set(ids)
    const before = this.items.length
    this.items = this.items.filter(item => !set.has(item.id))
    return before - this.items.length
  }

  seed(items: MenuItem[]): void {
    this.items = items.map(item => ({ ...item }))
    this.nextId = items.reduce((max, item) => Math.max(max, item.id), 0) + 1
  }
}
