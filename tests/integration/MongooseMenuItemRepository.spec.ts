import { MongoMemoryServer } from 'mongodb-memory-server'

import { DuplicateNameError } from '../../src/Domain/errors/DomainError'
import { MongooseConnection } from '../../src/Infrastructure/database/MongooseConnection'
import { CounterModel } from '../../src/Infrastructure/database/models/CounterModel'
import { MenuItemModel } from '../../src/Infrastructure/database/models/MenuItemModel'
import { MongooseMenuItemRepository } from '../../src/Infrastructure/database/repositories/MongooseMenuItemRepository'

describe('MongooseMenuItemRepository (integração)', () => {
  let mongo: MongoMemoryServer
  const connection = new MongooseConnection()
  const repository = new MongooseMenuItemRepository()

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create()
    await connection.connect(mongo.getUri())
    await MenuItemModel.init()
    await CounterModel.init()
  })

  afterEach(async () => {
    await MenuItemModel.deleteMany({})
    await CounterModel.deleteMany({})
  })

  afterAll(async () => {
    await connection.disconnect()
    await mongo.stop()
  })

  it('atribui ids sequenciais iniciando em 1', async () => {
    const first = await repository.create({ name: 'Eletrodomésticos', parentId: null })
    const second = await repository.create({ name: 'Informática', parentId: null })

    expect(first.id).toBe(1)
    expect(second.id).toBe(2)
  })

  it('persiste e mapeia parentId corretamente', async () => {
    const root = await repository.create({ name: 'Eletrodomésticos', parentId: null })
    const child = await repository.create({ name: 'Televisores', parentId: root.id })

    expect(child).toEqual({ id: 2, name: 'Televisores', parentId: 1 })
    expect(await repository.findById(child.id)).toEqual(child)
  })

  it('findById retorna null quando ausente', async () => {
    expect(await repository.findById(999)).toBeNull()
  })

  it('existsByName reflete a presença do nome', async () => {
    await repository.create({ name: 'Eletrodomésticos', parentId: null })

    expect(await repository.existsByName('Eletrodomésticos')).toBe(true)
    expect(await repository.existsByName('Inexistente')).toBe(false)
  })

  it('converte a violação do índice único em DuplicateNameError', async () => {
    await repository.create({ name: 'Eletrodomésticos', parentId: null })

    await expect(
      repository.create({ name: 'Eletrodomésticos', parentId: null }),
    ).rejects.toBeInstanceOf(DuplicateNameError)
  })

  it('deleteByIds remove os ids informados e retorna a contagem', async () => {
    await repository.create({ name: 'A', parentId: null })
    await repository.create({ name: 'B', parentId: null })
    await repository.create({ name: 'C', parentId: null })

    const deleted = await repository.deleteByIds([1, 3])

    expect(deleted).toBe(2)
    const remaining = (await repository.findAll()).map(i => i.id)
    expect(remaining).toEqual([2])
  })
})
