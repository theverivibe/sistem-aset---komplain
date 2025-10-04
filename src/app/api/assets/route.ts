import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyAuth } from '@/lib/auth'
import { ActivityLogger } from '@/lib/activity-logger'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '10')
    const offset = parseInt(searchParams.get('offset') || '0')

    const assets = await db.asset.findMany({
      take: limit,
      skip: offset,
      include: {
        category: true,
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

    const total = await db.asset.count()

    return NextResponse.json({
      assets,
      total,
      limit,
      offset,
    })
  } catch (error) {
    console.error('Error fetching assets:', error)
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

    const asset = await db.asset.create({
      data: {
        code: data.code,
        name: data.name,
        description: data.description,
        serialNumber: data.serialNumber,
        brand: data.brand,
        model: data.model,
        purchaseDate: data.purchaseDate ? new Date(data.purchaseDate) : null,
        purchasePrice: data.purchasePrice,
        condition: data.condition || 'GOOD',
        status: data.status || 'AVAILABLE',
        location: data.location,
        categoryId: data.categoryId,
        assignedToId: data.assignedToId || null,
      },
      include: {
        category: true,
        assignedTo: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    })

    // Log asset creation
    await ActivityLogger.logAssetCreated(auth.user.id, asset.id, asset.name)

    return NextResponse.json(asset)
  } catch (error) {
    console.error('Error creating asset:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}