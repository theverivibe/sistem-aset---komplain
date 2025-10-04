'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/stores/auth-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Laptop, 
  Monitor, 
  Printer, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Users, 
  Package,
  Plus,
  Eye,
  Edit,
  Trash2,
  FileText,
  QrCode
} from 'lucide-react'

interface DashboardStats {
  totalAssets: number
  availableAssets: number
  assignedAssets: number
  maintenanceAssets: number
  totalComplains: number
  openComplains: number
  inProgressComplains: number
  resolvedComplains: number
  totalUsers: number
}

interface Asset {
  id: string
  code: string
  name: string
  status: string
  condition: string
  assignedTo?: {
    name: string
  }
  category: {
    name: string
  }
}

interface Complain {
  id: string
  ticketCode: string
  title: string
  status: string
  priority: string
  reportedBy: {
    name: string
  }
  assignedTo?: {
    name: string
  }
  createdAt: string
}

export default function StaffITDashboard() {
  const router = useRouter()
  const { user, isAuthenticated, logout } = useAuthStore()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentAssets, setRecentAssets] = useState<Asset[]>([])
  const [recentComplains, setRecentComplains] = useState<Complain[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'STAFF_IT') {
      router.push('/login')
      return
    }

    fetchDashboardData()
  }, [isAuthenticated, user, router])

  const fetchDashboardData = async () => {
    try {
      // Fetch dashboard stats
      const statsResponse = await fetch('/api/dashboard/stats')
      if (statsResponse.ok) {
        const statsData = await statsResponse.json()
        setStats(statsData)
      }

      // Fetch recent assets
      const assetsResponse = await fetch('/api/assets?limit=5')
      if (assetsResponse.ok) {
        const assetsData = await assetsResponse.json()
        setRecentAssets(assetsData.assets || [])
      }

      // Fetch recent complains
      const complainsResponse = await fetch('/api/complains?limit=5')
      if (complainsResponse.ok) {
        const complainsData = await complainsResponse.json()
        setRecentComplains(complainsData.complains || [])
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    router.push('/login')
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'AVAILABLE': return 'bg-green-100 text-green-800'
      case 'ASSIGNED': return 'bg-blue-100 text-blue-800'
      case 'MAINTENANCE': return 'bg-yellow-100 text-yellow-800'
      case 'BROKEN': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'LOW': return 'bg-gray-100 text-gray-800'
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800'
      case 'HIGH': return 'bg-orange-100 text-orange-800'
      case 'URGENT': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getComplainStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN': return 'bg-red-100 text-red-800'
      case 'IN_PROGRESS': return 'bg-yellow-100 text-yellow-800'
      case 'RESOLVED': return 'bg-green-100 text-green-800'
      case 'CLOSED': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Memuat dashboard...</p>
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
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">Dashboard Staff IT</h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                {user?.name} ({user?.role})
              </span>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Aset</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalAssets || 0}</div>
              <p className="text-xs text-muted-foreground">
                {stats?.availableAssets || 0} tersedia
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Komplain Aktif</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.openComplains || 0}</div>
              <p className="text-xs text-muted-foreground">
                {stats?.inProgressComplains || 0} dalam proses
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Pengguna</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalUsers || 0}</div>
              <p className="text-xs text-muted-foreground">
                Terdaftar dalam sistem
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Selesai</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.resolvedComplains || 0}</div>
              <p className="text-xs text-muted-foreground">
                Komplain diselesaikan
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-8">
          <Button onClick={() => router.push('/assets/new')} className="h-20 flex-col">
            <Plus className="h-6 w-6 mb-2" />
            Tambah Aset
          </Button>
          <Button onClick={() => router.push('/complains/new')} variant="outline" className="h-20 flex-col">
            <Plus className="h-6 w-6 mb-2" />
            Buat Komplain
          </Button>
          <Button onClick={() => router.push('/assets')} variant="outline" className="h-20 flex-col">
            <Eye className="h-6 w-6 mb-2" />
            Kelola Aset
          </Button>
          <Button onClick={() => router.push('/complains')} variant="outline" className="h-20 flex-col">
            <Eye className="h-6 w-6 mb-2" />
            Kelola Komplain
          </Button>
          <Button onClick={() => router.push('/reports')} variant="outline" className="h-20 flex-col">
            <FileText className="h-6 w-6 mb-2" />
            Laporan
          </Button>
          <Button onClick={() => router.push('/qrcode')} variant="outline" className="h-20 flex-col">
            <QrCode className="h-6 w-6 mb-2" />
            QR Code
          </Button>
        </div>

        {/* Recent Data */}
        <Tabs defaultValue="assets" className="space-y-4">
          <TabsList>
            <TabsTrigger value="assets">Aset Terbaru</TabsTrigger>
            <TabsTrigger value="complains">Komplain Terbaru</TabsTrigger>
          </TabsList>

          <TabsContent value="assets">
            <Card>
              <CardHeader>
                <CardTitle>Aset Terbaru</CardTitle>
                <CardDescription>5 aset yang terakhir ditambahkan</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentAssets.length === 0 ? (
                    <p className="text-center text-gray-500 py-8">Belum ada data aset</p>
                  ) : (
                    recentAssets.map((asset) => (
                      <div key={asset.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="p-2 bg-blue-100 rounded-lg">
                            <Laptop className="h-6 w-6 text-blue-600" />
                          </div>
                          <div>
                            <h4 className="font-medium">{asset.name}</h4>
                            <p className="text-sm text-gray-600">{asset.code} • {asset.category.name}</p>
                            {asset.assignedTo && (
                              <p className="text-sm text-gray-600">Ditugaskan ke: {asset.assignedTo.name}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={getStatusColor(asset.status)}>
                            {asset.status}
                          </Badge>
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="complains">
            <Card>
              <CardHeader>
                <CardTitle>Komplain Terbaru</CardTitle>
                <CardDescription>5 komplain yang terakhir dibuat</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentComplains.length === 0 ? (
                    <p className="text-center text-gray-500 py-8">Belum ada data komplain</p>
                  ) : (
                    recentComplains.map((complain) => (
                      <div key={complain.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="p-2 bg-orange-100 rounded-lg">
                            <AlertTriangle className="h-6 w-6 text-orange-600" />
                          </div>
                          <div>
                            <h4 className="font-medium">{complain.title}</h4>
                            <p className="text-sm text-gray-600">{complain.ticketCode} • {complain.reportedBy.name}</p>
                            <p className="text-sm text-gray-600">
                              {new Date(complain.createdAt).toLocaleDateString('id-ID')}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={getPriorityColor(complain.priority)}>
                            {complain.priority}
                          </Badge>
                          <Badge className={getComplainStatusColor(complain.status)}>
                            {complain.status}
                          </Badge>
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}