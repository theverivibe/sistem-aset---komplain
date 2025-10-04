import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyAuth } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAuth(request)
    if (!auth.success || !auth.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') || ''
    const role = searchParams.get('role') || ''
    const department = searchParams.get('department') || ''
    const limit = parseInt(searchParams.get('limit') || '1000')
    const offset = parseInt(searchParams.get('offset') || '0')

    const where: any = {}
    
    // Status filter
    if (status) {
      where.isActive = status === 'active'
    }

    // Role filter
    if (role && role !== 'all') {
      where.role = role
    }

    // Department filter
    if (department && department !== 'all') {
      where.department = department
    }

    const users = await db.user.findMany({
      where,
      take: limit,
      skip: offset,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: {
            assets: true,
            reportedComplaints: true
          }
        }
      }
    })

    // Get last login for each user from activity logs
    const userIds = users.map(user => user.id)
    const lastLoginActivities = await db.activityLog.findMany({
      where: {
        userId: { in: userIds },
        action: 'USER_LOGIN'
      },
      select: {
        userId: true,
        createdAt: true
      },
      orderBy: { createdAt: 'desc' }
    })

    // Create a map of last login times
    const lastLoginMap = new Map<string, string>()
    lastLoginActivities.forEach(activity => {
      if (!lastLoginMap.has(activity.userId)) {
        lastLoginMap.set(activity.userId, activity.createdAt.toISOString())
      }
    })

    const formattedUsers = users.map(user => ({
      id: user.id,
      name: user.name,
      email: user.email,
      employeeId: user.employeeId,
      role: user.role,
      department: user.department,
      position: user.position,
      isActive: user.isActive,
      assetsCount: user._count.assets,
      complaintsCount: user._count.reportedComplaints,
      lastLogin: lastLoginMap.get(user.id)
    }))

    return NextResponse.json({
      users: formattedUsers,
      pagination: {
        limit,
        offset,
        total: users.length
      }
    })
  } catch (error) {
    console.error('Error fetching user reports:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}