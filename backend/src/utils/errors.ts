import { GraphQLError } from 'graphql'

export enum ErrorCode {
  BAD_USER_INPUT = 'BAD_USER_INPUT',
  UNAUTHENTICATED = 'UNAUTHENTICATED',
  FORBIDDEN = 'FORBIDDEN',
  NOT_FOUND = 'NOT_FOUND',
  INTERNAL_SERVER_ERROR = 'INTERNAL_SERVER_ERROR',
  CONFLICT = 'CONFLICT',
}

export class AppError extends GraphQLError {
  constructor(message: string, code: ErrorCode = ErrorCode.INTERNAL_SERVER_ERROR, details?: any) {
    super(message, {
      extensions: {
        code,
        details,
        timestamp: new Date().toISOString(),
      },
    })
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: any) {
    super(message, ErrorCode.BAD_USER_INPUT, details)
  }
}

export class AuthError extends AppError {
  constructor(message: string = 'Not authenticated') {
    super(message, ErrorCode.UNAUTHENTICATED)
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Access denied') {
    super(message, ErrorCode.FORBIDDEN)
  }
}

export class NotFoundError extends AppError {
  constructor(message: string) {
    super(message, ErrorCode.NOT_FOUND)
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, ErrorCode.CONFLICT)
  }
}
