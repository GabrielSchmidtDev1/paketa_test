import { RequestHandler } from 'express'

import { CreateMenuItem } from '../../../Application/use-cases/CreateMenuItem'
import { DeleteMenuItem } from '../../../Application/use-cases/DeleteMenuItem'
import { GetMenu } from '../../../Application/use-cases/GetMenu'
import { CreateMenuItemBody, DeleteMenuItemParams } from '../schemas/menu.schemas'

export class MenuController {
  constructor(
    private readonly createMenuItem: CreateMenuItem,
    private readonly deleteMenuItem: DeleteMenuItem,
    private readonly getMenu: GetMenu,
  ) {}

  create: RequestHandler = async (_req, res) => {
    const body = res.locals.body as CreateMenuItemBody
    const output = await this.createMenuItem.execute({
      name: body.name,
      relatedId: body.relatedId ?? null,
    })
    res.status(201).json(output)
  }

  remove: RequestHandler = async (_req, res) => {
    const { id } = res.locals.params as DeleteMenuItemParams
    await this.deleteMenuItem.execute(id)
    res.status(200).json({ id: String(id) })
  }

  list: RequestHandler = async (_req, res) => {
    const menu = await this.getMenu.execute()
    res.status(200).json(menu)
  }
}
