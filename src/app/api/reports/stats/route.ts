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
    const dateRange = searchParams.get('dateRange') || ''
    const startDate = searchParams.get('startDate') || ''
    const endDate = searchParams.get('endDate') || ''

    // Build date filter
    let dateFilter: any = {}
    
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
        dateFilter = {
          gte: filterDate
        }
      }
    }

    // Custom date range
    if (startDate && endDate) {
      dateFilter = {
        gte: new Date(startDate),
        lte: new Date(endDate)
      }
    }

    // Get asset statistics
    const assetStats = await db.asset.groupBy({
      by: ['status'],
      _count: {
        id: true
      },
      where: dateFilter ? {
        purchaseDate: dateFilter
      } : {}
    })

    const totalAssets = assetStats.reduce((sum, stat) => sum + stat._count.id, 0)
    const activeAssets = assetStats.find(stat => stat.status === 'ACTIVE')?._count.id || 0
    const maintenanceAssets = assetStats.find(stat => stat.status === 'MAINTENANCE')?._count.id || 0
    const retiredAssets = assetStats.find(stat => stat.status === 'RETIRED')?._count.id || 0

    // Get user statistics
    const userStats = await db.user.groupBy({
      by: ['isActive'],
      _count: {
        id: true
      }
    })

    const totalUsers = userStats.reduce((sum, stat) => sum + stat._count.id, 0)
    const activeUsers = userStats.find(stat => stat.isActive === true)?._count.id || 0

    // Get complaint statistics
    const complaintStats = await db.complain.groupBy({
      by: ['status'],
      _count: {
        id: true
      },
      where: dateFilter ? {
        createdAt: dateFilter
      } : {}
    })

    const totalComplaints = complaintStats.reduce((sum, stat) => sum + stat._count.id, 0)
    const resolvedComplaints = complaintStats.find(stat => stat.status === 'RESOLVED')?._count.id || 0
    const pendingComplaints = complaintStats.find(stat => stat.status === 'PENDING')?._count.id || 0

    // Get total asset value
    const assetValueAgg = await db.asset.aggregate({
      _sum: {
        purchasePrice: true
      },
      where: dateFilter ? {
        purchaseDate: dateFilter
      } : {}
    })

    const totalValue = assetValueAgg._sum.purchasePrice || 0

    const stats = {
      totalAssets,
      activeAssets,
      maintenanceAssets,
      retiredAssets,
      totalUsers,
      activeUsers,
      totalComplaints,
      resolvedComplaints,
      pendingComplaints,
      totalValue
    }

    return NextResponse.json({ stats })
  } catch (error) {
    console.error('Error fetching report statistics:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}