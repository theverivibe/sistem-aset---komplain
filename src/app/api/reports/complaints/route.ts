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
    const priority = searchParams.get('priority') || ''
    const type = searchParams.get('type') || ''
    const dateRange = searchParams.get('dateRange') || ''
    const startDate = searchParams.get('startDate') || ''
    const endDate = searchParams.get('endDate') || ''
    const limit = parseInt(searchParams.get('limit') || '1000')
    const offset = parseInt(searchParams.get('offset') || '0')

    const where: any = {}
    
    // Status filter
    if (status) {
      where.status = status
    }

    // Priority filter
    if (priority) {
      where.priority = priority
    }

    // Type filter
    if (type) {
      where.type = type
    }

    // Date range filter
    if (dateRange && dateRange !== 'all') {
      const now = new Date()
      let filterDate: Date

      switch (dateRange) {
        case 'today':
          filterDate = new Date(now.getFullYear(), now.getMonth(), now.getDate())
          break
        case 'week':
          filterDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
          break
        case 'month':
          filterDate = new Date(now.getFullYear(), now.getMonth(), 1)
          break
        case 'quarter':
          const quarter = Math.floor(now.getMonth() / 3)
          filterDate = new Date(now.getFullYear(), quarter * 3, 1)
          break
        case 'year':
          filterDate = new Date(now.getFullYear(), 0, 1)
          break
        default:
          filterDate = null
      }

      if (filterDate) {
        where.createdAt = {
          gte: filterDate
        }
      }
    }

    // Custom date range
    if (startDate && endDate) {
      where.createdAt = {
        gte: new Date(startDate),
        lte: new Date(endDate)
      }
    }

    // If not STAFF_IT, only show own complaints
    if (auth.user.role !== 'STAFF_IT') {
      where.reportedById = auth.user.id
    }

    const complaints = await db.complain.findMany({
      where,
      take: limit,
      skip: offset,
      orderBy: { createdAt: 'desc' },
      include: {
        reportedBy: {
          select: {
            name: true
          }
        },
        assignedTo: {
          select: {
            name: true
          }
        },
        asset: {
          select: {
            name: true
          }
        }
      }
    })

    const formattedComplaints = complaints.map(complaint => {
      const resolutionTime = complaint.resolvedAt 
        ? Math.abs(new Date(complaint.resolvedAt).getTime() - new Date(complaint.createdAt).getTime()) / (1000 * 60 * 60)
        : null

      return {
        id: complaint.id,
        ticketCode: complaint.ticketCode,
        title: complaint.title,
        type: complaint.type,
        priority: complaint.priority,
        status: complaint.status,
        reportedBy: complaint.reportedBy?.name || 'Unknown',
        assignedTo: complaint.assignedTo?.name,
        asset: complaint.asset?.name,
        createdAt: complaint.createdAt.toISOString(),
        resolvedAt: complaint.resolvedAt?.toISOString(),
        resolutionTime: resolutionTime
      }
    })

    return NextResponse.json({
      complaints: formattedComplaints,
      pagination: {
        limit,
        offset,
        total: complaints.length
      }
    })
  } catch (error) {
    console.error('Error fetching complaint reports:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}