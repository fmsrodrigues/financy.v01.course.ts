import 'reflect-metadata'
import express from 'express'
import cors from 'cors'
import { ApolloServer } from '@apollo/server'
import { expressMiddleware } from '@as-integrations/express5'
import { buildSchema } from 'type-graphql'
import { AuthResolver } from './resolvers/auth.resolver'
import { CategoryResolver } from './resolvers/category.resolver'
import { TransactionResolver } from './resolvers/transaction.resolver'
import { UserResolver } from './resolvers/user.resolver'
import { buildContext } from './graphql/context'

async function bootstrap() {
  const app = express()

  app.use(
    cors({
      origin: '*',
      credentials: true,
    })
  )

  const schema = await buildSchema({
    resolvers: [AuthResolver, CategoryResolver, TransactionResolver, UserResolver],
    validate: false,
    emitSchemaFile: './schema.graphql',
  })

  const server = new ApolloServer({
    schema,
  })

  await server.start()

  app.use(
    '/graphql',
    express.json(),
    expressMiddleware(server, {
      context: buildContext,
    })
  )

  const port = Number(process.env.PORT || 4000)

  app.listen(port, () => {
    console.log(`Server running on port ${port}`)
  })
}

bootstrap()
