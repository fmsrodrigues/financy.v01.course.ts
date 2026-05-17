import { createParamDecorator } from 'type-graphql'
import { GraphqlContext } from '../context'

export function CurrentUserId() {
  return createParamDecorator<GraphqlContext>(({ context }) => context.userId)
}
