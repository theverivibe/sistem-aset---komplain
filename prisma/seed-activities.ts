import { PrismaClient } from '@prisma/client'
import { ActivityLogger } from '../src/lib/activity-logger'

const prisma = new PrismaClient()

async function seedActivities() {
  console.log('🌱 Seeding activities...')

  // Get users
  const users = await prisma.user.findMany({
    where: { isActive: true }
  })

  if (users.length === 0) {
    console.log('❌ No users found. Please seed users first.')
    return
  }

  const staffIT = users.find(u => u.role === 'STAFF_IT') || users[0]

  // Sample activities over the past 30 days
  const today = new Date()

  for (let i = 30; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)

    // User login activities
    for (const user of users) {
      if (Math.random() > 0.3) { // 70% chance of login
        const loginTime = new Date(date)
        loginTime.setHours(8 + Math.floor(Math.random() * 2)) // 8-10 AM
        
        await prisma.activityLog.create({
          data: {
            action: 'USER_LOGIN',
            entity: 'User',
            description: 'User logged in',
            userId: user.id,
            createdAt: loginTime
          }
        })

        // Logout activity
        if (Math.random() > 0.2) { // 80% chance of logout
          const logoutTime = new Date(loginTime)
          logoutTime.setHours(17 + Math.floor(Math.random() * 2)) // 5-7 PM
          
          await prisma.activityLog.create({
            data: {
              action: 'USER_LOGOUT',
              entity: 'User',
              description: 'User logged out',
              userId: user.id,
              createdAt: logoutTime
            }
          })
        }
      }
    }

    // Generic activities
    if (Math.random() > 0.5) { // 50% chance of other activities
      const activityTime = new Date(date)
      activityTime.setHours(9 + Math.floor(Math.random() * 8)) // 9 AM - 5 PM

      const actions = ['ASSET_CREATED', 'ASSET_UPDATED', 'COMPLAIN_CREATED', 'COMPLAIN_UPDATED']
      const action = actions[Math.floor(Math.random() * actions.length)]

      await prisma.activityLog.create({
        data: {
          action,
          entity: action.includes('ASSET') ? 'Asset' : 'Complain',
          description: `${action.replace(/_/g, ' ').toLowerCase()} activity`,
          userId: staffIT.id,
          createdAt: activityTime
        }
      })
    }
  }

  console.log('✅ Activities seeded successfully!')
}

async function main() {
  try {
    await seedActivities()
  } catch (error) {
    console.error('❌ Error seeding activities:', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

if (require.main === module) {
  main()
}