import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Start simple seeding...')

  // Create users with hashed passwords
  const hashedPassword = await bcrypt.hash('password123', 10)

  const staffIT = await prisma.user.upsert({
    where: { email: 'staff.it@perusahaan.com' },
    update: {},
    create: {
      email: 'staff.it@perusahaan.com',
      name: 'IT Staff',
      password: hashedPassword,
      role: 'STAFF_IT',
      department: 'IT',
      phone: '08123456789',
    },
  })

  const principal = await prisma.user.upsert({
    where: { email: 'principal@perusahaan.com' },
    update: {},
    create: {
      email: 'principal@perusahaan.com',
      name: 'Principal Manager',
      password: hashedPassword,
      role: 'PRINCIPAL',
      department: 'Management',
      phone: '08234567890',
    },
  })

  const user1 = await prisma.user.upsert({
    where: { email: 'user1@perusahaan.com' },
    update: {},
    create: {
      email: 'user1@perusahaan.com',
      name: 'User Satu',
      password: hashedPassword,
      role: 'USER',
      department: 'Finance',
      phone: '08345678901',
    },
  })

  console.log('Users created:', { staffIT, principal, user1 })
  console.log('Simple seeding finished.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })