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
    const category = searchParams.get('category') || ''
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

    // Category filter
    if (category && category !== 'all') {
      where.category = {
        name: category
      }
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
        where.purchaseDate = {
          gte: filterDate
        }
      }
    }

    // Custom date range
    if (startDate && endDate) {
      where.purchaseDate = {
        gte: new Date(startDate),
        lte: new Date(endDate)
      }
    }

    const assets = await db.asset.findMany({
      where,
      take: limit,
      skip: offset,
      orderBy: { purchaseDate: 'desc' },
      include: {
        category: {
          select: {
            name: true
          }
        },
        assignedTo: {
          select: {
            name: true
          }
        }
      }
    })

    const formattedAssets = assets.map(asset => ({
      id: asset.id,
      code: asset.code,
      name: asset.name,
      category: asset.category?.name || 'Tidak ada kategori',
      status: asset.status,
      condition: asset.condition,
      location: asset.location,
      assignedTo: asset.assignedTo?.name,
      purchaseDate: asset.purchaseDate.toISOString(),
      purchasePrice: asset.purchasePrice || 0,
      currentValue: asset.purchasePrice // Could calculate depreciation here
    }))

    return NextResponse.json({
      assets: formattedAssets,
      pagination: {
        limit,
        offset,
        total: assets.length
      }
    })
  } catch (error) {
    console.error('Error fetching asset reports:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}