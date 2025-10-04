import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    // Get asset stats
    const totalAssets = await db.asset.count()
    const availableAssets = await db.asset.count({ where: { status: 'AVAILABLE' } })
    const assignedAssets = await db.asset.count({ where: { status: 'ASSIGNED' } })
    const maintenanceAssets = await db.asset.count({ where: { status: 'MAINTENANCE' } })

    // Get complain stats
    const totalComplains = await db.complain.count()
    const openComplains = await db.complain.count({ where: { status: 'OPEN' } })
    const inProgressComplains = await db.complain.count({ where: { status: 'IN_PROGRESS' } })
    const resolvedComplains = await db.complain.count({ where: { status: 'RESOLVED' } })

    // Get user stats
    const totalUsers = await db.user.count()

    const stats = {
      totalAssets,
      availableAssets,
      assignedAssets,
      maintenanceAssets,
      totalComplains,
      openComplains,
      inProgressComplains,
      resolvedComplains,
      totalUsers,
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}