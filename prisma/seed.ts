import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Start seeding...')

  // Create categories
  const laptopCategory = await prisma.category.create({
    data: {
      name: 'Laptop',
      description: 'Perangkat laptop dan notebook',
    },
  })

  const monitorCategory = await prisma.category.create({
    data: {
      name: 'Monitor',
      description: 'Perangkat monitor LCD/LED',
    },
  })

  const printerCategory = await prisma.category.create({
    data: {
      name: 'Printer',
      description: 'Perangkat printer dan scanner',
    },
  })

  const networkCategory = await prisma.category.create({
    data: {
      name: 'Network',
      description: 'Perangkat jaringan (router, switch, dll)',
    },
  })

  // Create users with hashed passwords
  const hashedPassword = await bcrypt.hash('password123', 10)

  const staffIT = await prisma.user.create({
    data: {
      email: 'staff.it@perusahaan.com',
      name: 'IT Staff',
      password: hashedPassword,
      role: 'STAFF_IT',
      department: 'IT',
      phone: '08123456789',
    },
  })

  const principal = await prisma.user.create({
    data: {
      email: 'principal@perusahaan.com',
      name: 'Principal Manager',
      password: hashedPassword,
      role: 'PRINCIPAL',
      department: 'Management',
      phone: '08234567890',
    },
  })

  const user1 = await prisma.user.create({
    data: {
      email: 'user1@perusahaan.com',
      name: 'User Satu',
      password: hashedPassword,
      role: 'USER',
      department: 'Finance',
      phone: '08345678901',
    },
  })

  const user2 = await prisma.user.create({
    data: {
      email: 'user2@perusahaan.com',
      name: 'User Dua',
      password: hashedPassword,
      role: 'USER',
      department: 'HR',
      phone: '08456789012',
    },
  })

  // Create sample assets
  const asset1 = await prisma.asset.create({
    data: {
      code: 'LAP001',
      name: 'Laptop Dell Latitude 5420',
      description: 'Laptop untuk staff finance',
      serialNumber: 'DL54202023001',
      brand: 'Dell',
      model: 'Latitude 5420',
      purchaseDate: new Date('2023-01-15'),
      purchasePrice: 15000000,
      condition: 'GOOD',
      status: 'ASSIGNED',
      location: 'Kantor Pusat',
      categoryId: laptopCategory.id,
      assignedToId: user1.id,
    },
  })

  const asset2 = await prisma.asset.create({
    data: {
      code: 'MON001',
      name: 'Monitor LG 24MP60G',
      description: 'Monitor LED 24 inch',
      serialNumber: 'LG24MP602023001',
      brand: 'LG',
      model: '24MP60G',
      purchaseDate: new Date('2023-02-20'),
      purchasePrice: 2500000,
      condition: 'GOOD',
      status: 'ASSIGNED',
      location: 'Kantor Pusat',
      categoryId: monitorCategory.id,
      assignedToId: user2.id,
    },
  })

  const asset3 = await prisma.asset.create({
    data: {
      code: 'PRI001',
      name: 'Printer HP LaserJet Pro M404n',
      description: 'Printer laser untuk kantor',
      serialNumber: 'HPM404N2023001',
      brand: 'HP',
      model: 'LaserJet Pro M404n',
      purchaseDate: new Date('2023-03-10'),
      purchasePrice: 4500000,
      condition: 'GOOD',
      status: 'AVAILABLE',
      location: 'Ruang IT',
      categoryId: printerCategory.id,
    },
  })

  // Create sample complains
  const complain1 = await prisma.complain.create({
    data: {
      ticketCode: 'TKT001',
      title: 'Laptop lambat dan sering hang',
      description: 'Laptop Dell Latitude 5420 saya menjadi sangat lambat belakangan ini, sering hang saat membuka aplikasi office',
      type: 'ASSET',
      priority: 'HIGH',
      status: 'OPEN',
      assetId: asset1.id,
      reportedById: user1.id,
      assignedToId: staffIT.id,
    },
  })

  const complain2 = await prisma.complain.create({
    data: {
      ticketCode: 'TKT002',
      title: 'Tidak bisa connect ke WiFi',
      description: 'Saya tidak bisa connect ke WiFi kantor, sudah coba restart laptop tetap tidak bisa',
      type: 'GENERAL',
      priority: 'MEDIUM',
      status: 'IN_PROGRESS',
      reportedById: user2.id,
      assignedToId: staffIT.id,
    },
  })

  console.log('Seeding finished.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })