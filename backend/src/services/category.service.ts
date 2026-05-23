import { prismaClient } from '../prisma/prisma'
import { CreateCategoryInput, UpdateCategoryInput } from '../dtos/input/category.input'
import { NotFoundError } from '../utils/errors'

export class CategoryService {
  async list(userId: string) {
    return prismaClient.category.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    })
  }

  async create(userId: string, data: CreateCategoryInput) {
    return prismaClient.category.create({
      data: {
        name: data.name,
        description: data.description,
        color: data.color,
        icon: data.icon,
        userId,
      },
    })
  }

  async update(userId: string, id: string, data: UpdateCategoryInput) {
    const category = await prismaClient.category.findFirst({
      where: { id, userId },
    })
    if (!category) throw new NotFoundError('Category not found')

    return prismaClient.category.update({
      where: { id },
      data: {
        name: data.name ?? category.name,
        description: data.description ?? category.description,
        color: data.color ?? category.color,
        icon: data.icon ?? category.icon,
      },
    })
  }

  async remove(userId: string, id: string) {
    const category = await prismaClient.category.findFirst({
      where: { id, userId },
    })
    if (!category) throw new NotFoundError('Category not found')

    await prismaClient.category.delete({
      where: { id },
    })
    return true
  }
}
