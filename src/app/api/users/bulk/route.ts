import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyAuth } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAuth(request)
    if (!auth.success || auth.user?.role !== 'STAFF_IT') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { action, userIds } = body

    if (!action || !userIds || !Array.isArray(userIds)) {
      return NextResponse.json(
        { error: 'Action and userIds are required' },
        { status: 400 }
      )
    }

    switch (action) {
      case 'activate':
        await db.user.updateMany({
          where: { id: { in: userIds } },
          data: { isActive: true }
        })
        break

      case 'deactivate':
        // Check if users have open complains
        const openComplains = await db.complain.count({
          where: {
            reportedById: { in: userIds },
            status: { not: 'RESOLVED' }
          }
        })

        if (openComplains > 0) {
          return NextResponse.json(
            { error: 'Cannot deactivate users with open complains' },
            { status: 400 }
          )
        }

        await db.user.updateMany({
          where: { id: { in: userIds } },
          data: { isActive: false }
        })
        break

      case 'delete':
        // Check if users have assigned assets
        const assignedAssets = await db.asset.count({
          where: { assignedToId: { in: userIds } }
        })

        if (assignedAssets > 0) {
          return NextResponse.json(
            { error: 'Cannot delete users with assigned assets' },
            { status: 400 }
          )
        }

        // Check if users have open complains
        const openComplainsDelete = await db.complain.count({
          where: {
            OR: [
              { reportedById: { in: userIds }, status: { not: 'RESOLVED' } },
              { assignedToId: { in: userIds }, status: { not: 'RESOLVED' } }
            ]
          }
        })

        if (openComplainsDelete > 0) {
          return NextResponse.json(
            { error: 'Cannot delete users with open complains' },
            { status: 400 }
          )
        }

        await db.user.deleteMany({
          where: { id: { in: userIds } }
        })
        break

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        )
    }

    return NextResponse.json({ 
      message: `Bulk ${action} completed successfully`,
      affectedUsers: userIds.length
    })
  } catch (error) {
    console.error('Error performing bulk action:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}