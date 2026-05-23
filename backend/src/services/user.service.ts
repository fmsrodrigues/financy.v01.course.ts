import { prismaClient } from '../prisma/prisma'
import { UpdateUserInput } from '../dtos/input/user.input'
import { UserModel } from '../models/user.model'
import { NotFoundError } from '../utils/errors'

export class UserService {
  async update(userId: string, data: UpdateUserInput): Promise<UserModel> {
    try {
      const user = await prismaClient.user.update({
        where: { id: userId },
        data: {
          name: data.name ?? undefined,
        },
      })

      return user
    } catch (error: any) {
      if (error.code === 'P2025') {
        throw new NotFoundError('User not found')
      }
      throw error
    }
  }
}
