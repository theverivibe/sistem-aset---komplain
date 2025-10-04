import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyAuth } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAuth(request)
    if (!auth.success || !auth.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { qrData } = body

    if (!qrData) {
      return NextResponse.json(
        { error: 'QR data is required' },
        { status: 400 }
      )
    }

    let parsedData

    try {
      parsedData = JSON.parse(qrData)
    } catch (error) {
      return NextResponse.json(
        { error: 'Invalid QR code format' },
        { status: 400 }
      )
    }

    if (parsedData.type === 'ASSET' && parsedData.id) {
      // Fetch asset details
      const asset = await db.asset.findUnique({
        where: { id: parsedData.id },
        include: {
          category: {
            select: { name: true }
          },
          assignedTo: {
            select: { name: true, email: true, department: true }
          }
        }
      })

      if (!asset) {
        return NextResponse.json({ error: 'Asset not found' }, { status: 404 })
      }

      // Log the scan activity
      await db.activityLog.create({
        data: {
          action: 'ASSET_SCANNED',
          entity: 'ASSET',
          entityId: asset.id,
          description: `Scanned QR code for asset ${asset.code} - ${asset.name}`,
          userId: auth.user.id
        }
      })

      return NextResponse.json({
        success: true,
        type: 'ASSET',
        asset: {
          id: asset.id,
          code: asset.code,
          name: asset.name,
          description: asset.description,
          category: asset.category?.name,
          status: asset.status,
          condition: asset.condition,
          location: asset.location,
          brand: asset.brand,
          model: asset.model,
          serialNumber: asset.serialNumber,
          purchaseDate: asset.purchaseDate,
          purchasePrice: asset.purchasePrice,
          assignedTo: asset.assignedTo,
          qrGeneratedAt: parsedData.generatedAt,
          qrGeneratedBy: parsedData.generatedBy
        },
        scannedAt: new Date().toISOString(),
        scannedBy: auth.user.name
      })
    } else if (parsedData.type === 'CUSTOM') {
      // Handle custom QR codes
      await db.activityLog.create({
        data: {
          action: 'CUSTOM_QR_SCANNED',
          entity: 'CUSTOM',
          description: `Scanned custom QR code: ${JSON.stringify(parsedData)}`,
          userId: auth.user.id
        }
      })

      return NextResponse.json({
        success: true,
        type: 'CUSTOM',
        data: parsedData,
        scannedAt: new Date().toISOString(),
        scannedBy: auth.user.name
      })
    } else {
      return NextResponse.json(
        { error: 'Unknown QR code type' },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error('Error scanning QR code:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}