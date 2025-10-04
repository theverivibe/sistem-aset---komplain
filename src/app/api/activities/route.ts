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
    const type = searchParams.get('type') || ''
    const userId = searchParams.get('userId') || ''
    const limit = parseInt(searchParams.get('limit') || '100')
    const offset = parseInt(searchParams.get('offset') || '0')

    const where: any = {}
    
    if (type) {
      where.action = type
    }

    if (userId) {
      where.userId = userId
    }

    // If not STAFF_IT, only show own activities
    if (auth.user.role !== 'STAFF_IT') {
      where.userId = auth.user.id
    }

    const activities = await db.activityLog.findMany({
      where,
      take: limit,
      skip: offset,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        }
      }
    })

    const formattedActivities = activities.map(activity => ({
      id: activity.id,
      type: activity.action,
      description: activity.description || `${activity.action} on ${activity.entity}`,
      userId: activity.userId,
      userName: activity.user.name,
      userEmail: activity.user.email,
      userRole: activity.user.role,
      targetId: activity.entityId,
      targetType: activity.entity,
      metadata: {},
      createdAt: activity.createdAt
    }))

    return NextResponse.json({
      activities: formattedActivities,
      pagination: {
        limit,
        offset,
        total: activities.length
      }
    })
  } catch (error) {
    console.error('Error fetching activities:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAuth(request)
    if (!auth.success || !auth.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { type, description, targetId, targetType, metadata } = body

    if (!type || !targetType) {
      return NextResponse.json(
        { error: 'Type and target type are required' },
        { status: 400 }
      )
    }

    const activity = await db.activityLog.create({
      data: {
        action: type,
        entity: targetType,
        entityId: targetId,
        description: description || `${type} on ${targetType}`,
        userId: auth.user.id
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        }
      }
    })

    const formattedActivity = {
      id: activity.id,
      type: activity.action,
      description: activity.description || `${activity.action} on ${activity.entity}`,
      userId: activity.userId,
      userName: activity.user.name,
      userEmail: activity.user.email,
      userRole: activity.user.role,
      targetId: activity.entityId,
      targetType: activity.entity,
      metadata: {},
      createdAt: activity.createdAt
    }

    return NextResponse.json(formattedActivity, { status: 201 })
  } catch (error) {
    console.error('Error creating activity:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}