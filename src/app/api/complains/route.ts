import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyAuth } from '@/lib/auth'
import { ActivityLogger } from '@/lib/activity-logger'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '10')
    const offset = parseInt(searchParams.get('offset') || '0')

    const complains = await db.complain.findMany({
      take: limit,
      skip: offset,
      include: {
        asset: {
          select: {
            name: true,
            code: true,
          },
        },
        reportedBy: {
          select: {
            name: true,
            email: true,
          },
        },
        assignedTo: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    const total = await db.complain.count()

    return NextResponse.json({
      complains,
      total,
      limit,
      offset,
    })
  } catch (error) {
    console.error('Error fetching complains:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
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

    const data = await request.json()

    // Generate ticket code
    const ticketCount = await db.complain.count()
    const ticketCode = `TKT${String(ticketCount + 1).padStart(3, '0')}`

    const complain = await db.complain.create({
      data: {
        ticketCode,
        title: data.title,
        description: data.description,
        type: data.type || 'GENERAL',
        priority: data.priority || 'MEDIUM',
        status: 'OPEN',
        assetId: data.assetId || null,
        reportedById: data.reportedById,
        assignedToId: data.assignedToId || null,
      },
      include: {
        asset: {
          select: {
            name: true,
            code: true,
          },
        },
        reportedBy: {
          select: {
            name: true,
            email: true,
          },
        },
        assignedTo: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    })

    // Log complain creation
    await ActivityLogger.logComplainCreated(auth.user.id, complain.id, complain.ticketCode, complain.title)

    return NextResponse.json(complain)
  } catch (error) {
    console.error('Error creating complain:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}