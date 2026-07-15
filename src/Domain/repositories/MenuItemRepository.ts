import { MenuItem, NewMenuItem } from '../entities/MenuItem'

export interface MenuItemRepository {
  create(data: NewMenuItem): Promise<MenuItem>
  findAll(): Promise<MenuItem[]>
  findById(id: number): Promise<MenuItem | null>
  existsByName(name: string): Promise<boolean>
  deleteByIds(ids: number[]): Promise<number>
}
