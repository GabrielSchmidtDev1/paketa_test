import { CreateMenuItem } from '../../src/Application/use-cases/CreateMenuItem'
import {
  DuplicateNameError,
  ParentNotFoundError,
} from '../../src/Domain/errors/DomainError'
import { InMemoryMenuItemRepository } from '../helpers/InMemoryMenuItemRepository'

describe('CreateMenuItem', () => {
  let repository: InMemoryMenuItemRepository
  let useCase: CreateMenuItem

  beforeEach(() => {
    repository = new InMemoryMenuItemRepository()
    useCase = new CreateMenuItem(repository)
  })

  it('cria um item raiz e retorna o id como String', async () => {
    const output = await useCase.execute({ name: 'Eletrodomésticos' })

    expect(output).toEqual({ id: '1' })
    const persisted = await repository.findById(1)
    expect(persisted).toEqual({ id: 1, name: 'Eletrodomésticos', parentId: null })
  })

  it('trata relatedId ausente como item raiz (parentId null)', async () => {
    await useCase.execute({ name: 'Informática' })
    expect(await repository.findById(1)).toMatchObject({ parentId: null })
  })

  it('vincula ao pai quando relatedId é informado', async () => {
    await useCase.execute({ name: 'Eletrodomésticos' })
    const output = await useCase.execute({ name: 'Televisores', relatedId: 1 })

    expect(output).toEqual({ id: '2' })
    expect(await repository.findById(2)).toMatchObject({ parentId: 1 })
  })

  it('rejeita nome duplicado com DuplicateNameError', async () => {
    await useCase.execute({ name: 'Eletrodomésticos' })

    await expect(useCase.execute({ name: 'Eletrodomésticos' })).rejects.toBeInstanceOf(
      DuplicateNameError,
    )
  })

  it('rejeita relatedId inexistente com ParentNotFoundError', async () => {
    await expect(
      useCase.execute({ name: 'Televisores', relatedId: 999 }),
    ).rejects.toBeInstanceOf(ParentNotFoundError)
  })

  it('não persiste o item quando a validação de pai falha', async () => {
    await expect(
      useCase.execute({ name: 'Televisores', relatedId: 999 }),
    ).rejects.toBeInstanceOf(ParentNotFoundError)

    expect(await repository.findAll()).toHaveLength(0)
  })
})
