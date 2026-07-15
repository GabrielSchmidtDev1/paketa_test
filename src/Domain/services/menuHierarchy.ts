import { MenuItem, MenuNode } from '../entities/MenuItem'

export function buildMenuTree(items: MenuItem[]): MenuNode[] {
  const sorted = [...items].sort((a, b) => a.id - b.id)

  const nodesById = new Map<number, MenuNode>()
  for (const item of sorted) {
    nodesById.set(item.id, { id: String(item.id), name: item.name })
  }

  const roots: MenuNode[] = []
  for (const item of sorted) {
    const node = nodesById.get(item.id)!
    const parent =
      item.parentId !== null ? nodesById.get(item.parentId) : undefined

    if (!parent) {
      roots.push(node)
      continue
    }
    ;(parent.submenus ??= []).push(node)
  }

  return roots
}

export function collectSubtreeIds(items: MenuItem[], rootId: number): number[] {
  const childrenByParent = new Map<number, number[]>()
  for (const item of items) {
    if (item.parentId === null) continue
    const siblings = childrenByParent.get(item.parentId) ?? []
    siblings.push(item.id)
    childrenByParent.set(item.parentId, siblings)
  }

  const exists = items.some(item => item.id === rootId)
  if (!exists) return []

  const collected: number[] = []
  const stack: number[] = [rootId]
  while (stack.length > 0) {
    const current = stack.pop()!
    collected.push(current)
    const children = childrenByParent.get(current)
    if (children) stack.push(...children)
  }

  return collected
}
