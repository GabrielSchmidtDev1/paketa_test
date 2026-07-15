import { z } from 'zod'

export const createMenuItemBodySchema = z
  .object({
    name: z
      .string({ required_error: 'name is required' })
      .trim()
      .min(1, 'name must not be empty'),
    relatedId: z
      .number({ invalid_type_error: 'relatedId must be a number' })
      .int('relatedId must be an integer')
      .positive('relatedId must be positive')
      .optional(),
  })
  .strict()

export type CreateMenuItemBody = z.infer<typeof createMenuItemBodySchema>

export const deleteMenuItemParamsSchema = z.object({
  id: z.coerce
    .number({ invalid_type_error: 'id must be a number' })
    .int('id must be an integer')
    .positive('id must be positive'),
})

export type DeleteMenuItemParams = z.infer<typeof deleteMenuItemParamsSchema>
