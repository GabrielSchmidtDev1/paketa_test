import { Application } from 'express'

import { CreateMenuItem } from '../Application/use-cases/CreateMenuItem'
import { DeleteMenuItem } from '../Application/use-cases/DeleteMenuItem'
import { GetMenu } from '../Application/use-cases/GetMenu'
import { MongooseMenuItemRepository } from '../Infrastructure/database/repositories/MongooseMenuItemRepository'
import { MenuController } from '../Framework/http/controllers/MenuController'
import { buildApp } from '../Framework/http/app'

export function buildApplication(): Application {
  const repository = new MongooseMenuItemRepository()

  const controller = new MenuController(
    new CreateMenuItem(repository),
    new DeleteMenuItem(repository),
    new GetMenu(repository),
  )

  return buildApp(controller)
}
