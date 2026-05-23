import { prismaClient } from '../../src/prisma/prisma'

export const resetDb = async () => {
  await prismaClient.refreshToken.deleteMany({})
  await prismaClient.transaction.deleteMany({})
  await prismaClient.category.deleteMany({})
  await prismaClient.user.deleteMany({})
}
