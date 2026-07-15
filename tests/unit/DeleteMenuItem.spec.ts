import { DeleteMenuItem } from '../../src/Application/use-cases/DeleteMenuItem'
import { MenuItemNotFoundError } from '../../src/Domain/errors/DomainError'
import { InMemoryMenuItemRepository } from '../helpers/InMemoryMenuItemRepository'

describe('DeleteMenuItem', () => {
  let repository: InMemoryMenuItemRepository
  let useCase: DeleteMenuItem

  beforeEach(() => {
    repository = new InMemoryMenuItemRepository()
    useCase = new DeleteMenuItem(repository)
    repository.seed([
      { id: 1, name: 'Eletrodomésticos', parentId: null },
      { id: 2, name: 'Televisores', parentId: 1 },
      { id: 3, name: 'LCD', parentId: 2 },
      { id: 4, name: '110', parentId: 3 },
      { id: 5, name: '220', parentId: 3 },
      { id: 6, name: 'Plasma', parentId: 2 },
      { id: 7, name: 'Informática', parentId: null },
    ])
  })

  it('exclui uma folha sem afetar os demais', async () => {
    await useCase.execute(4)

    const remaining = (await repository.findAll()).map(i => i.id).sort((a, b) => a - b)
    expect(remaining).toEqual([1, 2, 3, 5, 6, 7])
  })

  it('exclui em cascata o nó e todos os descendentes', async () => {
    await useCase.execute(2)

    const remaining = (await repository.findAll()).map(i => i.id).sort((a, b) => a - b)
    expect(remaining).toEqual([1, 7])
  })

  it('exclui um ramo raiz inteiro', async () => {
    await useCase.execute(1)

    const remaining = (await repository.findAll()).map(i => i.id).sort((a, b) => a - b)
    expect(remaining).toEqual([7])
  })

  it('rejeita id inexistente com MenuItemNotFoundError', async () => {
    await expect(useCase.execute(999)).rejects.toBeInstanceOf(MenuItemNotFoundError)
  })

  it('não remove nada quando o id não existe', async () => {
    await expect(useCase.execute(999)).rejects.toBeInstanceOf(MenuItemNotFoundError)
    expect(await repository.findAll()).toHaveLength(7)
  })
})
