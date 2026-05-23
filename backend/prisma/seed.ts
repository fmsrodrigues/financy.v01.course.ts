import { prismaClient } from '../src/prisma/prisma'
import { hashPassword } from '../src/utils/hash'
import { TRANSACTION_TYPES } from '../src/utils/transaction-type'

async function main() {
  const password = await hashPassword('123456789')

  // Clean existing data to ensure a fresh start
  console.log('Cleaning existing data...')
  await prismaClient.transaction.deleteMany()
  await prismaClient.category.deleteMany()
  await prismaClient.refreshToken.deleteMany()
  await prismaClient.user.deleteMany()

  const users = [
    { name: 'John Doe', email: 'johndoe@test.com' },
    { name: 'Jane Doe', email: 'janedoe@test.com' },
  ]

  const categoryConfigs = [
    { name: 'Trabalho', color: 'green', icon: 'briefcase-business', description: 'Salário e rendas extras' },
    { name: 'Transporte', color: 'blue', icon: 'car-front', description: 'Combustível e passagens' },
    { name: 'Saúde', color: 'red', icon: 'heart-pulse', description: 'Farmácia e consultas' },
    { name: 'Educação', color: 'purple', icon: 'book-open', description: 'Cursos e materiais' },
    { name: 'Lazer', color: 'pink', icon: 'ticket', description: 'Cinema e viagens' },
    { name: 'Compras', color: 'orange', icon: 'shopping-cart', description: 'Eletrônicos e roupas' },
    { name: 'Casa', color: 'yellow', icon: 'house', description: 'Aluguel e contas' },
    { name: 'Alimentação', color: 'green', icon: 'utensils', description: 'Restaurantes e mercado' },
    { name: 'Outros', color: 'gray', icon: 'tag', description: 'Despesas diversas' },
  ]

  const distribution = [15, 10, 8, 5, 4, 3, 2, 2, 1] // 50 items

  for (const userConfig of users) {
    const user = await prismaClient.user.create({
      data: {
        ...userConfig,
        password,
      },
    })

    console.log(`Created user: ${user.email}`)

    const categories = []
    for (const catConfig of categoryConfigs) {
      const category = await prismaClient.category.create({
        data: {
          ...catConfig,
          userId: user.id,
        },
      })
      categories.push(category)
    }

    console.log(`Created 9 categories for ${user.email}`)

    const transactionsData = []
    let totalItems = 0

    for (let i = 0; i < categories.length; i++) {
      const count = distribution[i] ?? 0
      const category = categories[i]

      if (!category) continue

      for (let j = 0; j < count; j++) {
        const isIncome = category.name === 'Trabalho' || (category.name === 'Outros' && j % 3 === 0)
        const type = isIncome ? TRANSACTION_TYPES.income : TRANSACTION_TYPES.expense
        const baseAmount = isIncome ? 1000 : 10
        const amount = Math.floor(Math.random() * baseAmount) + 50.5

        transactionsData.push({
          amount,
          type,
          description: `${category.name} transaction ${j + 1}`,
          date: new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000), // Random date in last 30 days
          userId: user.id,
          categoryId: category.id,
        })
        totalItems++
      }
    }

    await prismaClient.transaction.createMany({
      data: transactionsData,
    })

    console.log(`Created ${totalItems} transactions for ${user.email}`)
  }
}

main()
  .then(async () => {
    console.log('Seed completed successfully')
    await prismaClient.$disconnect()
  })
  .catch(async (error) => {
    console.error(error)
    await prismaClient.$disconnect()
    process.exit(1)
  })
