import { GetMenu } from '../../src/Application/use-cases/GetMenu'
import { InMemoryMenuItemRepository } from '../helpers/InMemoryMenuItemRepository'

describe('GetMenu', () => {
  let repository: InMemoryMenuItemRepository
  let useCase: GetMenu

  beforeEach(() => {
    repository = new InMemoryMenuItemRepository()
    useCase = new GetMenu(repository)
  })

  it('retorna array vazio quando não há itens', async () => {
    expect(await useCase.execute()).toEqual([])
  })

  it('monta a árvore aninhada a partir dos itens persistidos', async () => {
    repository.seed([
      { id: 1, name: 'Eletrodomésticos', parentId: null },
      { id: 2, name: 'Televisores', parentId: 1 },
      { id: 3, name: 'Plasma', parentId: 2 },
    ])

    expect(await useCase.execute()).toEqual([
      {
        id: '1',
        name: 'Eletrodomésticos',
        submenus: [
          { id: '2', name: 'Televisores', submenus: [{ id: '3', name: 'Plasma' }] },
        ],
      },
    ])
  })
})
