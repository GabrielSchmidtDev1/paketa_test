import { ErrorRequestHandler, RequestHandler } from 'express'
import { ZodError } from 'zod'

import {
  DuplicateNameError,
  MenuItemNotFoundError,
  ParentNotFoundError,
} from '../../../Domain/errors/DomainError'

interface ErrorResponse {
  error: string
  message: string
  details?: unknown
}

export const notFoundHandler: RequestHandler = (req, res) => {
  const body: ErrorResponse = {
    error: 'NotFound',
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  }
  res.status(404).json(body)
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    const body: ErrorResponse = {
      error: 'ValidationError',
      message: 'Request validation failed.',
      details: err.issues.map(issue => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    }
    res.status(422).json(body)
    return
  }

  if (err instanceof DuplicateNameError) {
    res.status(409).json({ error: err.name, message: err.message })
    return
  }

  if (err instanceof ParentNotFoundError) {
    res.status(422).json({ error: err.name, message: err.message })
    return
  }

  if (err instanceof MenuItemNotFoundError) {
    res.status(404).json({ error: err.name, message: err.message })
    return
  }

  console.error('[unhandled-error]', err)
  res
    .status(500)
    .json({ error: 'InternalServerError', message: 'Unexpected error.' })
}
