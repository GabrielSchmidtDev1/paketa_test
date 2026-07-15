import { MenuItem } from '../../src/Domain/entities/MenuItem'
import {
  buildMenuTree,
  collectSubtreeIds,
} from '../../src/Domain/services/menuHierarchy'

describe('buildMenuTree', () => {
  it('returns an empty array for no items', () => {
    expect(buildMenuTree([])).toEqual([])
  })

  it('omits `submenus` for leaf nodes', () => {
    const items: MenuItem[] = [{ id: 1, name: 'Eletrodomésticos', parentId: null }]

    expect(buildMenuTree(items)).toEqual([
      { id: '1', name: 'Eletrodomésticos' },
    ])
  })

  it('serializes ids as String', () => {
    const [root] = buildMenuTree([{ id: 42, name: 'Root', parentId: null }])
    expect(root!.id).toBe('42')
  })

  it('assembles the nested tree from the challenge example', () => {
    const items: MenuItem[] = [
      { id: 1, name: 'Eletrodomésticos', parentId: null },
      { id: 2, name: 'Televisores', parentId: 1 },
      { id: 3, name: 'LCD', parentId: 2 },
      { id: 4, name: '110', parentId: 3 },
      { id: 5, name: '220', parentId: 3 },
      { id: 6, name: 'Plasma', parentId: 2 },
      { id: 7, name: 'Informática', parentId: null },
      { id: 8, name: 'Computadores', parentId: 7 },
      { id: 9, name: 'Apple', parentId: 8 },
      { id: 10, name: 'MacBook', parentId: 9 },
      { id: 11, name: 'Cabos', parentId: 10 },
      { id: 12, name: 'iMac', parentId: 9 },
    ]

    expect(buildMenuTree(items)).toEqual([
      {
        id: '1',
        name: 'Eletrodomésticos',
        submenus: [
          {
            id: '2',
            name: 'Televisores',
            submenus: [
              {
                id: '3',
                name: 'LCD',
                submenus: [
                  { id: '4', name: '110' },
                  { id: '5', name: '220' },
                ],
              },
              { id: '6', name: 'Plasma' },
            ],
          },
        ],
      },
      {
        id: '7',
        name: 'Informática',
        submenus: [
          {
            id: '8',
            name: 'Computadores',
            submenus: [
              {
                id: '9',
                name: 'Apple',
                submenus: [
                  {
                    id: '10',
                    name: 'MacBook',
                    submenus: [{ id: '11', name: 'Cabos' }],
                  },
                  { id: '12', name: 'iMac' },
                ],
              },
            ],
          },
        ],
      },
    ])
  })

  it('orders roots and children by ascending id regardless of input order', () => {
    const items: MenuItem[] = [
      { id: 6, name: 'Plasma', parentId: 2 },
      { id: 2, name: 'Televisores', parentId: null },
      { id: 3, name: 'LCD', parentId: 2 },
      { id: 1, name: 'Áudio', parentId: null },
    ]

    const tree = buildMenuTree(items)

    expect(tree.map(n => n.id)).toEqual(['1', '2'])
    const televisores = tree.find(n => n.id === '2')!
    expect(televisores.submenus!.map(n => n.id)).toEqual(['3', '6'])
  })

  it('promotes an item with a dangling parentId to root instead of dropping it', () => {
    const items: MenuItem[] = [
      { id: 5, name: 'Órfão', parentId: 999 },
    ]

    expect(buildMenuTree(items)).toEqual([{ id: '5', name: 'Órfão' }])
  })
})

describe('collectSubtreeIds', () => {
  const items: MenuItem[] = [
    { id: 1, name: 'Eletrodomésticos', parentId: null },
    { id: 2, name: 'Televisores', parentId: 1 },
    { id: 3, name: 'LCD', parentId: 2 },
    { id: 4, name: '110', parentId: 3 },
    { id: 5, name: '220', parentId: 3 },
    { id: 6, name: 'Plasma', parentId: 2 },
    { id: 7, name: 'Informática', parentId: null },
  ]

  it('returns just the id for a leaf', () => {
    expect(collectSubtreeIds(items, 4).sort((a, b) => a - b)).toEqual([4])
  })

  it('collects the node and all descendants for cascade delete', () => {
    expect(collectSubtreeIds(items, 2).sort((a, b) => a - b)).toEqual([2, 3, 4, 5, 6])
  })

  it('collects an entire branch from its root', () => {
    expect(collectSubtreeIds(items, 1).sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6])
  })

  it('returns an empty array when the id is absent', () => {
    expect(collectSubtreeIds(items, 999)).toEqual([])
  })
})
