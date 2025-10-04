'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/stores/auth-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  FileText,
  Download,
  Calendar,
  Filter,
  RefreshCw,
  ArrowLeft,
  BarChart3,
  TrendingUp,
  Package,
  Users,
  AlertTriangle,
  CheckCircle,
  Clock,
  Eye
} from 'lucide-react'
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface AssetReport {
  id: string
  code: string
  name: string
  category: string
  status: string
  condition: string
  location: string
  assignedTo?: string
  purchaseDate: string
  purchasePrice: number
  currentValue?: number
}

interface UserReport {
  id: string
  name: string
  email: string
  employeeId: string
  role: string
  department: string
  position: string
  isActive: boolean
  assetsCount: number
  complaintsCount: number
  lastLogin?: string
}

interface ComplaintReport {
  id: string
  ticketCode: string
  title: string
  type: string
  priority: string
  status: string
  reportedBy: string
  assignedTo?: string
  asset?: string
  createdAt: string
  resolvedAt?: string
  resolutionTime?: number
}

interface ReportStats {
  totalAssets: number
  activeAssets: number
  maintenanceAssets: number
  retiredAssets: number
  totalUsers: number
  activeUsers: number
  totalComplaints: number
  resolvedComplaints: number
  pendingComplaints: number
  totalValue: number
}

export default function ReportsPage() {
  const router = useRouter()
  const { user, isAuthenticated, logout } = useAuthStore()
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  
  // Report data
  const [assetReports, setAssetReports] = useState<AssetReport[]>([])
  const [userReports, setUserReports] = useState<UserReport[]>([])
  const [complaintReports, setComplaintReports] = useState<ComplaintReport[]>([])
  const [reportStats, setReportStats] = useState<ReportStats | null>(null)
  
  // Filters
  const [dateRange, setDateRange] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [userFilter, setUserFilter] = useState<string>('all')
  
  // Date inputs for custom range
  const [startDate, setStartDate] = useState<string>('')
  const [endDate, setEndDate] = useState<string>('')

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }

    fetchReportData()
  }, [isAuthenticated, router, dateRange, statusFilter, categoryFilter, userFilter])

  const fetchReportData = async () => {
    try {
      const params = new URLSearchParams({
        ...(dateRange !== 'all' && { dateRange }),
        ...(statusFilter !== 'all' && { status: statusFilter }),
        ...(categoryFilter !== 'all' && { category: categoryFilter }),
        ...(userFilter !== 'all' && { user: userFilter }),
        ...(startDate && { startDate }),
        ...(endDate && { endDate })
      })

      // Fetch all report data
      const [assetsRes, usersRes, complaintsRes, statsRes] = await Promise.all([
        fetch(`/api/reports/assets?${params}`),
        fetch(`/api/reports/users?${params}`),
        fetch(`/api/reports/complaints?${params}`),
        fetch(`/api/reports/stats?${params}`)
      ])

      if (assetsRes.ok) {
        const assetsData = await assetsRes.json()
        setAssetReports(assetsData.assets || [])
      }

      if (usersRes.ok) {
        const usersData = await usersRes.json()
        setUserReports(usersData.users || [])
      }

      if (complaintsRes.ok) {
        const complaintsData = await complaintsRes.json()
        setComplaintReports(complaintsData.complaints || [])
      }

      if (statsRes.ok) {
        const statsData = await statsRes.json()
        setReportStats(statsData.stats)
      }
    } catch (error) {
      console.error('Error fetching report data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await fetchReportData()
    setIsRefreshing(false)
  }

  const exportReport = async (type: 'assets' | 'users' | 'complaints' | 'summary') => {
    try {
      const params = new URLSearchParams({
        type,
        ...(dateRange !== 'all' && { dateRange }),
        ...(statusFilter !== 'all' && { status: statusFilter }),
        ...(categoryFilter !== 'all' && { category: categoryFilter }),
        ...(userFilter !== 'all' && { user: userFilter }),
        ...(startDate && { startDate }),
        ...(endDate && { endDate })
      })

      const response = await fetch(`/api/reports/export?${params}`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `report-${type}-${new Date().toISOString().split('T')[0]}.csv`
        a.click()
        window.URL.revokeObjectURL(url)
      }
    } catch (error) {
      console.error('Error exporting report:', error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
      case 'available':
      case 'resolved':
        return 'bg-green-100 text-green-800'
      case 'maintenance':
      case 'pending':
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800'
      case 'retired':
      case 'closed':
        return 'bg-gray-100 text-gray-800'
      case 'broken':
      case 'urgent':
      case 'high':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-blue-100 text-blue-800'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'low':
        return 'bg-blue-100 text-blue-800'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800'
      case 'high':
        return 'bg-orange-100 text-orange-800'
      case 'urgent':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR'
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID')
  }

  const calculateResolutionTime = (createdAt: string, resolvedAt?: string) => {
    if (!resolvedAt) return '-'
    const created = new Date(createdAt)
    const resolved = new Date(resolvedAt)
    const diffHours = Math.abs(resolved.getTime() - created.getTime()) / (1000 * 60 * 60)
    return `${Math.round(diffHours)} jam`
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Memuat data laporan...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => router.back()}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Kembali
              </Button>
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                <h1 className="text-xl font-semibold text-gray-900">Laporan Sistem</h1>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={isRefreshing}
              >
                {isRefreshing ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600"></div>
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
              </Button>
              <span className="text-sm text-gray-600">
                {user?.name} ({user?.role})
              </span>
              <Button variant="outline" size="sm" onClick={logout}>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        {reportStats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Aset</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{reportStats.totalAssets}</div>
                <p className="text-xs text-muted-foreground">
                  {reportStats.activeAssets} aktif, {reportStats.maintenanceAssets} maintenance
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Pengguna</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{reportStats.totalUsers}</div>
                <p className="text-xs text-muted-foreground">
                  {reportStats.activeUsers} pengguna aktif
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Komplain</CardTitle>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{reportStats.totalComplaints}</div>
                <p className="text-xs text-muted-foreground">
                  {reportStats.resolvedComplaints} diselesaikan, {reportStats.pendingComplaints} pending
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Nilai Total Aset</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(reportStats.totalValue)}</div>
                <p className="text-xs text-muted-foreground">
                  Nilai keseluruhan aset
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Filter Laporan</CardTitle>
            <CardDescription>Saring laporan berdasarkan kriteria tertentu</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div>
                <Label htmlFor="dateRange">Rentang Tanggal</Label>
                <Select value={dateRange} onValueChange={setDateRange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih rentang tanggal" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Waktu</SelectItem>
                    <SelectItem value="today">Hari Ini</SelectItem>
                    <SelectItem value="week">Minggu Ini</SelectItem>
                    <SelectItem value="month">Bulan Ini</SelectItem>
                    <SelectItem value="quarter">Kuartal Ini</SelectItem>
                    <SelectItem value="year">Tahun Ini</SelectItem>
                    <SelectItem value="custom">Kustom</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {dateRange === 'custom' && (
                <>
                  <div>
                    <Label htmlFor="startDate">Tanggal Mulai</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="endDate">Tanggal Selesai</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />
                  </div>
                </>
              )}

              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Filter status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Status</SelectItem>
                    <SelectItem value="active">Aktif</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                    <SelectItem value="retired">Retired</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="category">Kategori</Label>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Filter kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Kategori</SelectItem>
                    <SelectItem value="electronics">Elektronik</SelectItem>
                    <SelectItem value="furniture">Furniture</SelectItem>
                    <SelectItem value="vehicle">Kendaraan</SelectItem>
                    <SelectItem value="other">Lainnya</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Export Buttons */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Ekspor Laporan</CardTitle>
            <CardDescription>Unduh laporan dalam format CSV</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <Button onClick={() => exportReport('summary')} variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Ekspor Ringkasan
              </Button>
              <Button onClick={() => exportReport('assets')} variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Ekspor Laporan Aset
              </Button>
              <Button onClick={() => exportReport('users')} variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Ekspor Laporan Pengguna
              </Button>
              <Button onClick={() => exportReport('complaints')} variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Ekspor Laporan Komplain
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Report Tables */}
        <Tabs defaultValue="assets" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="assets">Laporan Aset</TabsTrigger>
            <TabsTrigger value="users">Laporan Pengguna</TabsTrigger>
            <TabsTrigger value="complaints">Laporan Komplain</TabsTrigger>
          </TabsList>

          <TabsContent value="assets">
            <Card>
              <CardHeader>
                <CardTitle>Laporan Aset</CardTitle>
                <CardDescription>Daftar semua aset dalam sistem</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Kode</TableHead>
                        <TableHead>Nama</TableHead>
                        <TableHead>Kategori</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Kondisi</TableHead>
                        <TableHead>Lokasi</TableHead>
                        <TableHead>Ditugaskan Kepada</TableHead>
                        <TableHead>Tanggal Pembelian</TableHead>
                        <TableHead>Harga</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {assetReports.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={9} className="text-center py-8">
                            Tidak ada data aset
                          </TableCell>
                        </TableRow>
                      ) : (
                        assetReports.map((asset) => (
                          <TableRow key={asset.id}>
                            <TableCell className="font-medium">{asset.code}</TableCell>
                            <TableCell>{asset.name}</TableCell>
                            <TableCell>{asset.category}</TableCell>
                            <TableCell>
                              <Badge className={getStatusColor(asset.status)}>
                                {asset.status}
                              </Badge>
                            </TableCell>
                            <TableCell>{asset.condition}</TableCell>
                            <TableCell>{asset.location}</TableCell>
                            <TableCell>{asset.assignedTo || '-'}</TableCell>
                            <TableCell>{formatDate(asset.purchaseDate)}</TableCell>
                            <TableCell>{formatCurrency(asset.purchasePrice)}</TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle>Laporan Pengguna</CardTitle>
                <CardDescription>Daftar semua pengguna dalam sistem</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nama</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>ID Karyawan</TableHead>
                        <TableHead>Peran</TableHead>
                        <TableHead>Departemen</TableHead>
                        <TableHead>Posisi</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Jumlah Aset</TableHead>
                        <TableHead>Jumlah Komplain</TableHead>
                        <TableHead>Login Terakhir</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {userReports.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={10} className="text-center py-8">
                            Tidak ada data pengguna
                          </TableCell>
                        </TableRow>
                      ) : (
                        userReports.map((user) => (
                          <TableRow key={user.id}>
                            <TableCell className="font-medium">{user.name}</TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell>{user.employeeId}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{user.role}</Badge>
                            </TableCell>
                            <TableCell>{user.department || '-'}</TableCell>
                            <TableCell>{user.position || '-'}</TableCell>
                            <TableCell>
                              <Badge className={user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                                {user.isActive ? 'Aktif' : 'Tidak Aktif'}
                              </Badge>
                            </TableCell>
                            <TableCell>{user.assetsCount}</TableCell>
                            <TableCell>{user.complaintsCount}</TableCell>
                            <TableCell>{user.lastLogin ? formatDate(user.lastLogin) : '-'}</TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="complaints">
            <Card>
              <CardHeader>
                <CardTitle>Laporan Komplain</CardTitle>
                <CardDescription>Daftar semua tiket komplain dalam sistem</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Kode Tiket</TableHead>
                        <TableHead>Judul</TableHead>
                        <TableHead>Tipe</TableHead>
                        <TableHead>Prioritas</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Dilaporkan Oleh</TableHead>
                        <TableHead>Ditugaskan Kepada</TableHead>
                        <TableHead>Aset</TableHead>
                        <TableHead>Tanggal Dibuat</TableHead>
                        <TableHead>Waktu Resolusi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {complaintReports.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={10} className="text-center py-8">
                            Tidak ada data komplain
                          </TableCell>
                        </TableRow>
                      ) : (
                        complaintReports.map((complaint) => (
                          <TableRow key={complaint.id}>
                            <TableCell className="font-medium">{complaint.ticketCode}</TableCell>
                            <TableCell>{complaint.title}</TableCell>
                            <TableCell>{complaint.type}</TableCell>
                            <TableCell>
                              <Badge className={getPriorityColor(complaint.priority)}>
                                {complaint.priority}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge className={getStatusColor(complaint.status)}>
                                {complaint.status}
                              </Badge>
                            </TableCell>
                            <TableCell>{complaint.reportedBy}</TableCell>
                            <TableCell>{complaint.assignedTo || '-'}</TableCell>
                            <TableCell>{complaint.asset || '-'}</TableCell>
                            <TableCell>{formatDate(complaint.createdAt)}</TableCell>
                            <TableCell>{calculateResolutionTime(complaint.createdAt, complaint.resolvedAt)}</TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}