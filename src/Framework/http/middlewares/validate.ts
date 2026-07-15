import { RequestHandler } from 'express'
import { ZodTypeAny } from 'zod'

type RequestSection = 'body' | 'params' | 'query'

export function validate(
  schema: ZodTypeAny,
  section: RequestSection,
): RequestHandler {
  return (req, res, next) => {
    const result = schema.safeParse(req[section])
    if (!result.success) {
      next(result.error)
      return
    }
    res.locals[section] = result.data
    next()
  }
}
