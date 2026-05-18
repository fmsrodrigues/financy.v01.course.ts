import { prismaClient } from './prisma'
import { hashPassword } from '../src/utils/hash'
import { TRANSACTION_TYPES } from '../src/utils/transaction-type'

async function main() {
  const password = await hashPassword('password123')

  const user = await prismaClient.user.upsert({
    where: { email: 'demo@financy.local' },
    update: {},
    create: {
      name: 'Demo User',
      email: 'demo@financy.local',
      password,
    },
  })

  const [food, salary, travel] = await Promise.all([
    prismaClient.category.upsert({
      where: { id: `${user.id}-food` },
      update: {},
      create: {
        id: `${user.id}-food`,
        name: 'Food',
        description: 'Meals and groceries',
        color: 'blue',
        icon: 'utensils',
        userId: user.id,
      },
    }),
    prismaClient.category.upsert({
      where: { id: `${user.id}-salary` },
      update: {},
      create: {
        id: `${user.id}-salary`,
        name: 'Salary',
        description: 'Income and bonuses',
        color: 'green',
        icon: 'piggy-bank',
        userId: user.id,
      },
    }),
    prismaClient.category.upsert({
      where: { id: `${user.id}-travel` },
      update: {},
      create: {
        id: `${user.id}-travel`,
        name: 'Travel',
        description: 'Transportation expenses',
        color: 'purple',
        icon: 'car-front',
        userId: user.id,
      },
    }),
  ])

  await prismaClient.transaction.createMany({
    data: [
      {
        amount: 4500,
        type: TRANSACTION_TYPES.income,
        description: 'Monthly salary',
        date: new Date(),
        userId: user.id,
        categoryId: salary.id,
      },
      {
        amount: 38.5,
        type: TRANSACTION_TYPES.expense,
        description: 'Lunch',
        date: new Date(),
        userId: user.id,
        categoryId: food.id,
      },
      {
        amount: 120.75,
        type: TRANSACTION_TYPES.expense,
        description: 'Taxi',
        date: new Date(),
        userId: user.id,
        categoryId: travel.id,
      },
    ],
    skipDuplicates: true,
  })
}

main()
  .then(async () => {
    await prismaClient.$disconnect()
  })
  .catch(async (error) => {
    console.error(error)
    await prismaClient.$disconnect()
    process.exit(1)
  })
