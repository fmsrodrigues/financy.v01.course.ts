import { prismaClient } from '../../prisma/prisma'
import { UpdateUserInput } from '../dtos/input/user.input'
import { UserModel } from '../models/user.model'

export class UserService {
  async update(userId: string, data: UpdateUserInput): Promise<UserModel> {
    const user = await prismaClient.user.update({
      where: { id: userId },
      data: {
        name: data.name ?? undefined,
      },
    })

    return user
  }
}
