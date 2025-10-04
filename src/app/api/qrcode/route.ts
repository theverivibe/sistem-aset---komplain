import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyAuth } from '@/lib/auth'
import QRCode from 'qrcode'

export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAuth(request)
    if (!auth.success || !auth.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { assetId, customData } = body

    if (!assetId && !customData) {
      return NextResponse.json(
        { error: 'Asset ID or custom data is required' },
        { status: 400 }
      )
    }

    let qrData: any = {}

    if (assetId) {
      // Generate QR code for existing asset
      const asset = await db.asset.findUnique({
        where: { id: assetId },
        include: {
          category: {
            select: { name: true }
          },
          assignedTo: {
            select: { name: true, email: true }
          }
        }
      })

      if (!asset) {
        return NextResponse.json({ error: 'Asset not found' }, { status: 404 })
      }

      qrData = {
        type: 'ASSET',
        id: asset.id,
        code: asset.code,
        name: asset.name,
        category: asset.category?.name,
        status: asset.status,
        location: asset.location,
        assignedTo: asset.assignedTo?.name,
        generatedAt: new Date().toISOString(),
        generatedBy: auth.user.name
      }
    } else if (customData) {
      // Generate QR code for custom data
      qrData = {
        type: 'CUSTOM',
        ...customData,
        generatedAt: new Date().toISOString(),
        generatedBy: auth.user.name
      }
    }

    // Generate QR code as base64
    const qrCodeBase64 = await QRCode.toDataURL(JSON.stringify(qrData), {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    })

    // If asset ID provided, update asset with QR code
    if (assetId) {
      await db.asset.update({
        where: { id: assetId },
        data: {
          qrCode: qrCodeBase64
        }
      })
    }

    return NextResponse.json({
      success: true,
      qrCode: qrCodeBase64,
      data: qrData
    })
  } catch (error) {
    console.error('Error generating QR code:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAuth(request)
    if (!auth.success || !auth.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const assetId = searchParams.get('assetId')

    if (!assetId) {
      return NextResponse.json(
        { error: 'Asset ID is required' },
        { status: 400 }
      )
    }

    const asset = await db.asset.findUnique({
      where: { id: assetId },
      select: {
        id: true,
        code: true,
        name: true,
        qrCode: true,
        category: {
          select: { name: true }
        },
        assignedTo: {
          select: { name: true }
        }
      }
    })

    if (!asset) {
      return NextResponse.json({ error: 'Asset not found' }, { status: 404 })
    }

    return NextResponse.json({
      asset: {
        id: asset.id,
        code: asset.code,
        name: asset.name,
        category: asset.category?.name,
        assignedTo: asset.assignedTo?.name,
        hasQRCode: !!asset.qrCode,
        qrCode: asset.qrCode
      }
    })
  } catch (error) {
    console.error('Error fetching QR code:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}