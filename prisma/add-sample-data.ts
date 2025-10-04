import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Adding sample data...')

  // Get existing users
  const users = await prisma.user.findMany()
  const staffIT = users.find(u => u.role === 'STAFF_IT')
  const user1 = users.find(u => u.email === 'user1@perusahaan.com')

  if (!staffIT || !user1) {
    console.log('Users not found, please run simple-seed first')
    return
  }

  // Create categories
  const laptopCategory = await prisma.category.upsert({
    where: { name: 'Laptop' },
    update: {},
    create: {
      name: 'Laptop',
      description: 'Perangkat laptop dan notebook',
    },
  })

  const monitorCategory = await prisma.category.upsert({
    where: { name: 'Monitor' },
    update: {},
    create: {
      name: 'Monitor',
      description: 'Perangkat monitor LCD/LED',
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
      assignedToId: user1.id,
    },
  })

  const asset3 = await prisma.asset.create({
    data: {
      code: 'LAP002',
      name: 'Laptop HP ProBook 440',
      description: 'Laptop cadangan',
      serialNumber: 'HP4402023001',
      brand: 'HP',
      model: 'ProBook 440',
      purchaseDate: new Date('2023-03-10'),
      purchasePrice: 12000000,
      condition: 'GOOD',
      status: 'AVAILABLE',
      location: 'Ruang IT',
      categoryId: laptopCategory.id,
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
      reportedById: user1.id,
      assignedToId: staffIT.id,
    },
  })

  console.log('Sample data added successfully!')
  console.log('Assets:', [asset1, asset2, asset3])
  console.log('Complains:', [complain1, complain2])
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })