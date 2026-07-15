import { Application } from 'express'
import { MongoMemoryServer } from 'mongodb-memory-server'
import request from 'supertest'

import { MongooseConnection } from '../../src/Infrastructure/database/MongooseConnection'
import { CounterModel } from '../../src/Infrastructure/database/models/CounterModel'
import { MenuItemModel } from '../../src/Infrastructure/database/models/MenuItemModel'
import { buildApplication } from '../../src/main/container'

describe('Menu endpoints (integração HTTP)', () => {
  let mongo: MongoMemoryServer
  let app: Application
  const connection = new MongooseConnection()

  async function createItem(name: string, relatedId?: number): Promise<number> {
    const payload = relatedId === undefined ? { name } : { name, relatedId }
    const response = await request(app).post('/api/v1/menu').send(payload)
    expect(response.status).toBe(201)
    return Number(response.body.id)
  }

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create()
    await connection.connect(mongo.getUri())
    await MenuItemModel.init()
    await CounterModel.init()
    app = buildApplication()
  })

  afterEach(async () => {
    await MenuItemModel.deleteMany({})
    await CounterModel.deleteMany({})
  })

  afterAll(async () => {
    await connection.disconnect()
    await mongo.stop()
  })

  describe('POST /api/v1/menu', () => {
    it('cria um item raiz e retorna 201 com id string', async () => {
      const response = await request(app)
        .post('/api/v1/menu')
        .send({ name: 'Eletrodomésticos' })

      expect(response.status).toBe(201)
      expect(response.body).toEqual({ id: '1' })
    })

    it('cria um sub-item vinculado ao pai via relatedId', async () => {
      const parentId = await createItem('Eletrodomésticos')
      const response = await request(app)
        .post('/api/v1/menu')
        .send({ name: 'Televisores', relatedId: parentId })

      expect(response.status).toBe(201)
      expect(response.body).toEqual({ id: '2' })
    })

    it('retorna 422 quando name está ausente', async () => {
      const response = await request(app).post('/api/v1/menu').send({ relatedId: 1 })
      expect(response.status).toBe(422)
      expect(response.body.error).toBe('ValidationError')
    })

    it('retorna 409 para nome duplicado', async () => {
      await createItem('Eletrodomésticos')
      const response = await request(app)
        .post('/api/v1/menu')
        .send({ name: 'Eletrodomésticos' })

      expect(response.status).toBe(409)
      expect(response.body.error).toBe('DuplicateNameError')
    })

    it('retorna 422 quando relatedId não existe', async () => {
      const response = await request(app)
        .post('/api/v1/menu')
        .send({ name: 'Órfão', relatedId: 999 })

      expect(response.status).toBe(422)
      expect(response.body.error).toBe('ParentNotFoundError')
    })
  })

  describe('GET /api/v1/menu', () => {
    it('retorna 200 e array vazio sem itens', async () => {
      const response = await request(app).get('/api/v1/menu')
      expect(response.status).toBe(200)
      expect(response.body).toEqual([])
    })

    it('reconstrói a árvore com aninhamento infinito no formato do desafio', async () => {
      const eletro = await createItem('Eletrodomésticos')
      const tv = await createItem('Televisores', eletro)
      const lcd = await createItem('LCD', tv)
      await createItem('110', lcd)
      await createItem('220', lcd)
      await createItem('Plasma', tv)
      const info = await createItem('Informática')
      const computadores = await createItem('Computadores', info)
      const apple = await createItem('Apple', computadores)
      const macbook = await createItem('MacBook', apple)
      await createItem('Cabos', macbook)
      await createItem('iMac', apple)

      const response = await request(app).get('/api/v1/menu')

      expect(response.status).toBe(200)
      expect(response.body).toEqual([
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
  })

  describe('DELETE /api/v1/menu/:id', () => {
    it('exclui um item e retorna 200', async () => {
      const id = await createItem('Eletrodomésticos')
      const response = await request(app).delete(`/api/v1/menu/${id}`)

      expect(response.status).toBe(200)
      const menu = await request(app).get('/api/v1/menu')
      expect(menu.body).toEqual([])
    })

    it('exclui em cascata toda a subárvore', async () => {
      const eletro = await createItem('Eletrodomésticos')
      const tv = await createItem('Televisores', eletro)
      await createItem('LCD', tv)
      const info = await createItem('Informática')

      const response = await request(app).delete(`/api/v1/menu/${eletro}`)
      expect(response.status).toBe(200)

      const menu = await request(app).get('/api/v1/menu')
      expect(menu.body).toEqual([{ id: String(info), name: 'Informática' }])
    })

    it('retorna 404 ao excluir id inexistente', async () => {
      const response = await request(app).delete('/api/v1/menu/999')
      expect(response.status).toBe(404)
      expect(response.body.error).toBe('MenuItemNotFoundError')
    })

    it('retorna 422 para id não numérico', async () => {
      const response = await request(app).delete('/api/v1/menu/abc')
      expect(response.status).toBe(422)
      expect(response.body.error).toBe('ValidationError')
    })
  })
})
