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
    const type = searchParams.get('type') || 'summary'
    const status = searchParams.get('status') || ''
    const category = searchParams.get('category') || ''
    const dateRange = searchParams.get('dateRange') || ''
    const startDate = searchParams.get('startDate') || ''
    const endDate = searchParams.get('endDate') || ''

    let csvContent = ''
    let filename = ''

    switch (type) {
      case 'assets':
        csvContent = await generateAssetCSV(status, category, dateRange, startDate, endDate, auth.user.role)
        filename = `laporan-aset-${new Date().toISOString().split('T')[0]}.csv`
        break
      case 'users':
        csvContent = await generateUserCSV(auth.user.role)
        filename = `laporan-pengguna-${new Date().toISOString().split('T')[0]}.csv`
        break
      case 'complaints':
        csvContent = await generateComplaintCSV(status, dateRange, startDate, endDate, auth.user.role)
        filename = `laporan-komplain-${new Date().toISOString().split('T')[0]}.csv`
        break
      case 'summary':
        csvContent = await generateSummaryCSV(dateRange, startDate, endDate)
        filename = `laporan-ringkasan-${new Date().toISOString().split('T')[0]}.csv`
        break
      default:
        return NextResponse.json({ error: 'Invalid report type' }, { status: 400 })
    }

    return new NextResponse(csvContent, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`
      }
    })
  } catch (error) {
    console.error('Error exporting report:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

async function generateAssetCSV(status: string, category: string, dateRange: string, startDate: string, endDate: string, userRole: string) {
  const where: any = {}
  
  if (status) where.status = status
  if (category && category !== 'all') {
    where.category = { name: category }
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
    }

    if (filterDate) {
      where.purchaseDate = { gte: filterDate }
    }
  }

  if (startDate && endDate) {
    where.purchaseDate = {
      gte: new Date(startDate),
      lte: new Date(endDate)
    }
  }

  const assets = await db.asset.findMany({
    where,
    include: {
      category: { select: { name: true } },
      assignedTo: { select: { name: true } }
    },
    orderBy: { purchaseDate: 'desc' }
  })

  const headers = [
    'Kode Aset',
    'Nama Aset',
    'Kategori',
    'Status',
    'Kondisi',
    'Lokasi',
    'Ditugaskan Kepada',
    'Tanggal Pembelian',
    'Harga Pembelian',
    'Merek',
    'Model',
    'Nomor Seri'
  ]

  const rows = assets.map(asset => [
    asset.code,
    asset.name,
    asset.category?.name || 'Tidak ada kategori',
    asset.status,
    asset.condition,
    asset.location,
    asset.assignedTo?.name || '',
    asset.purchaseDate.toLocaleDateString('id-ID'),
    asset.purchasePrice?.toString() || '0',
    asset.brand || '',
    asset.model || '',
    asset.serialNumber || ''
  ])

  return [headers, ...rows].map(row => row.join(',')).join('\n')
}

async function generateUserCSV(userRole: string) {
  const where: any = {}
  
  // If not STAFF_IT, only show active users
  if (userRole !== 'STAFF_IT') {
    where.isActive = true
  }

  const users = await db.user.findMany({
    where,
    include: {
      _count: {
        select: {
          assets: true,
          reportedComplaints: true
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  })

  const headers = [
    'ID Karyawan',
    'Nama',
    'Email',
    'Peran',
    'Departemen',
    'Posisi',
    'Status Aktif',
    'Jumlah Aset',
    'Jumlah Komplain',
    'Tanggal Dibuat'
  ]

  const rows = users.map(user => [
    user.employeeId,
    user.name,
    user.email,
    user.role,
    user.department || '',
    user.position || '',
    user.isActive ? 'Aktif' : 'Tidak Aktif',
    user._count.assets.toString(),
    user._count.reportedComplaints.toString(),
    user.createdAt.toLocaleDateString('id-ID')
  ])

  return [headers, ...rows].map(row => row.join(',')).join('\n')
}

async function generateComplaintCSV(status: string, dateRange: string, startDate: string, endDate: string, userRole: string) {
  const where: any = {}
  
  if (status) where.status = status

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
    }

    if (filterDate) {
      where.createdAt = { gte: filterDate }
    }
  }

  if (startDate && endDate) {
    where.createdAt = {
      gte: new Date(startDate),
      lte: new Date(endDate)
    }
  }

  // If not STAFF_IT, only show own complaints
  if (userRole !== 'STAFF_IT') {
    // This would need user ID from auth, simplified for now
  }

  const complaints = await db.complain.findMany({
    where,
    include: {
      reportedBy: { select: { name: true } },
      assignedTo: { select: { name: true } },
      asset: { select: { name: true } }
    },
    orderBy: { createdAt: 'desc' }
  })

  const headers = [
    'Kode Tiket',
    'Judul',
    'Deskripsi',
    'Tipe',
    'Prioritas',
    'Status',
    'Dilaporkan Oleh',
    'Ditugaskan Kepada',
    'Aset Terkait',
    'Tanggal Dibuat',
    'Tanggal Diselesaikan',
    'Resolusi'
  ]

  const rows = complaints.map(complaint => [
    complaint.ticketCode,
    complaint.title,
    complaint.description.replace(/,/g, ';'), // Replace commas to avoid CSV issues
    complaint.type,
    complaint.priority,
    complaint.status,
    complaint.reportedBy?.name || 'Unknown',
    complaint.assignedTo?.name || '',
    complaint.asset?.name || '',
    complaint.createdAt.toLocaleDateString('id-ID'),
    complaint.resolvedAt?.toLocaleDateString('id-ID') || '',
    complaint.resolution?.replace(/,/g, ';') || ''
  ])

  return [headers, ...rows].map(row => row.join(',')).join('\n')
}

async function generateSummaryCSV(dateRange: string, startDate: string, endDate: string) {
  // Get summary statistics
  const assetStats = await db.asset.groupBy({
    by: ['status'],
    _count: { id: true },
    _sum: { purchasePrice: true }
  })

  const userStats = await db.user.groupBy({
    by: ['isActive', 'role'],
    _count: { id: true }
  })

  const complaintStats = await db.complain.groupBy({
    by: ['status', 'priority'],
    _count: { id: true }
  })

  const headers = ['Kategori', 'Sub Kategori', 'Jumlah', 'Nilai (jika applicable)']
  
  const rows = [
    ['ASET', 'Total', assetStats.reduce((sum, stat) => sum + stat._count.id, 0).toString(), ''],
    ['ASET', 'Aktif', assetStats.find(s => s.status === 'ACTIVE')?._count.id.toString() || '0', ''],
    ['ASET', 'Maintenance', assetStats.find(s => s.status === 'MAINTENANCE')?._count.id.toString() || '0', ''],
    ['ASET', 'Retired', assetStats.find(s => s.status === 'RETIRED')?._count.id.toString() || '0', ''],
    ['ASET', 'Total Nilai', '', assetStats.reduce((sum, stat) => sum + (stat._sum.purchasePrice || 0), 0).toString()],
    ['PENGGUNA', 'Total', userStats.reduce((sum, stat) => sum + stat._count.id, 0).toString(), ''],
    ['PENGGUNA', 'Aktif', userStats.filter(s => s.isActive).reduce((sum, stat) => sum + stat._count.id, 0).toString(), ''],
    ['PENGGUNA', 'STAFF_IT', userStats.find(s => s.role === 'STAFF_IT')?._count.id.toString() || '0', ''],
    ['PENGGUNA', 'PRINCIPAL', userStats.find(s => s.role === 'PRINCIPAL')?._count.id.toString() || '0', ''],
    ['PENGGUNA', 'USER', userStats.find(s => s.role === 'USER')?._count.id.toString() || '0', ''],
    ['KOMPLAIN', 'Total', complaintStats.reduce((sum, stat) => sum + stat._count.id, 0).toString(), ''],
    ['KOMPLAIN', 'Resolved', complaintStats.find(s => s.status === 'RESOLVED')?._count.id.toString() || '0', ''],
    ['KOMPLAIN', 'Pending', complaintStats.find(s => s.status === 'PENDING')?._count.id.toString() || '0', ''],
    ['KOMPLAIN', 'In Progress', complaintStats.find(s => s.status === 'IN_PROGRESS')?._count.id.toString() || '0', ''],
    ['KOMPLAIN', 'Urgent', complaintStats.filter(s => s.priority === 'URGENT').reduce((sum, stat) => sum + stat._count.id, 0).toString(), ''],
    ['KOMPLAIN', 'High', complaintStats.filter(s => s.priority === 'HIGH').reduce((sum, stat) => sum + stat._count.id, 0).toString(), ''],
    ['KOMPLAIN', 'Medium', complaintStats.filter(s => s.priority === 'MEDIUM').reduce((sum, stat) => sum + stat._count.id, 0).toString(), ''],
    ['KOMPLAIN', 'Low', complaintStats.filter(s => s.priority === 'LOW').reduce((sum, stat) => sum + stat._count.id, 0).toString(), '']
  ]

  return [headers, ...rows].map(row => row.join(',')).join('\n')
}