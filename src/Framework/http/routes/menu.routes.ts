import { Router } from 'express'

import { MenuController } from '../controllers/MenuController'
import { asyncHandler } from '../middlewares/asyncHandler'
import { validate } from '../middlewares/validate'
import {
  createMenuItemBodySchema,
  deleteMenuItemParamsSchema,
} from '../schemas/menu.schemas'

export function buildMenuRouter(controller: MenuController): Router {
  const router = Router()

  router.post(
    '/',
    validate(createMenuItemBodySchema, 'body'),
    asyncHandler(controller.create),
  )

  router.delete(
    '/:id',
    validate(deleteMenuItemParamsSchema, 'params'),
    asyncHandler(controller.remove),
  )

  router.get('/', asyncHandler(controller.list))

  return router
}
