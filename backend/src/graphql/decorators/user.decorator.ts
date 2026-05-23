import { createParameterDecorator } from 'type-graphql'
import type { GraphqlContext } from '../context'

export function CurrentUser() {
  return createParameterDecorator<GraphqlContext>(({ context }) => context.userId)
}

