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
  Plus, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Download,
  Eye,
  QrCode
} from 'lucide-react'

interface Asset {
  id: string
  code: string
  name: string
  status: string
  condition: string
  category: {
    name: string
  }
  assignedAt: string
}

interface Complain {
  id: string
  ticketCode: string
  title: string
  status: string
  priority: string
  type: string
  createdAt: string
  asset?: {
    name: string
    code: string
  }
}

export default function UserDashboard() {
  const router = useRouter()
  const { user, isAuthenticated, logout } = useAuthStore()
  const [myAssets, setMyAssets] = useState<Asset[]>([])
  const [myComplains, setMyComplains] = useState<Complain[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'USER') {
      router.push('/login')
      return
    }

    fetchUserData()
  }, [isAuthenticated, user, router])

  const fetchUserData = async () => {
    try {
      // Fetch user's assets
      const assetsResponse = await fetch('/api/assets/my-assets', {
        headers: {
          'Authorization': `Bearer ${useAuthStore.getState().token}`,
          'Content-Type': 'application/json',
        },
      })
      if (assetsResponse.ok) {
        const assetsData = await assetsResponse.json()
        setMyAssets(assetsData.assets || [])
      }

      // Fetch user's complains
      const complainsResponse = await fetch('/api/complains/my-complains', {
        headers: {
          'Authorization': `Bearer ${useAuthStore.getState().token}`,
          'Content-Type': 'application/json',
        },
      })
      if (complainsResponse.ok) {
        const complainsData = await complainsResponse.json()
        setMyComplains(complainsData.complains || [])
      }
    } catch (error) {
      console.error('Error fetching user data:', error)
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
              <h1 className="text-xl font-semibold text-gray-900">Dashboard User</h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                {user?.name} ({user?.department})
              </span>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Selamat datang, {user?.name}!</h2>
          <p className="text-gray-600 mt-1">Kelola aset dan komplain Anda dengan mudah</p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Button onClick={() => router.push('/complains/new')} className="h-20 flex-col">
            <Plus className="h-6 w-6 mb-2" />
            Ajukan Komplain
          </Button>
          <Button onClick={() => router.push('/my-assets/scan')} variant="outline" className="h-20 flex-col">
            <QrCode className="h-6 w-6 mb-2" />
            Scan QR Aset
          </Button>
          <Button onClick={() => router.push('/my-assets/report')} variant="outline" className="h-20 flex-col">
            <Download className="h-6 w-6 mb-2" />
            Download Laporan
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Aset Saya</CardTitle>
              <Laptop className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{myAssets.length}</div>
              <p className="text-xs text-muted-foreground">
                Aset yang ditugaskan kepada Anda
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Komplain Aktif</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {myComplains.filter(c => c.status === 'OPEN' || c.status === 'IN_PROGRESS').length}
              </div>
              <p className="text-xs text-muted-foreground">
                Menunggu penyelesaian
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Selesai</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {myComplains.filter(c => c.status === 'RESOLVED' || c.status === 'CLOSED').length}
              </div>
              <p className="text-xs text-muted-foreground">
                Komplain telah diselesaikan
              </p>
            </CardContent>
          </Card>
        </div>

        {/* My Data */}
        <Tabs defaultValue="assets" className="space-y-4">
          <TabsList>
            <TabsTrigger value="assets">Aset Saya</TabsTrigger>
            <TabsTrigger value="complains">Komplain Saya</TabsTrigger>
          </TabsList>

          <TabsContent value="assets">
            <Card>
              <CardHeader>
                <CardTitle>Aset yang Ditugaskan kepada Saya</CardTitle>
                <CardDescription>Daftar aset yang saat ini menjadi tanggung jawab Anda</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {myAssets.length === 0 ? (
                    <div className="text-center py-8">
                      <Laptop className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">Belum ada aset yang ditugaskan kepada Anda</p>
                    </div>
                  ) : (
                    myAssets.map((asset) => (
                      <div key={asset.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="p-2 bg-blue-100 rounded-lg">
                            <Laptop className="h-6 w-6 text-blue-600" />
                          </div>
                          <div>
                            <h4 className="font-medium">{asset.name}</h4>
                            <p className="text-sm text-gray-600">{asset.code} • {asset.category.name}</p>
                            <p className="text-sm text-gray-600">
                              Ditugaskan sejak: {new Date(asset.assignedAt).toLocaleDateString('id-ID')}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={getStatusColor(asset.status)}>
                            {asset.status}
                          </Badge>
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Download className="h-4 w-4" />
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
                <CardTitle>Riwayat Komplain Saya</CardTitle>
                <CardDescription>Daftar komplain yang telah Anda ajukan</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {myComplains.length === 0 ? (
                    <div className="text-center py-8">
                      <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">Belum ada komplain yang Anda ajukan</p>
                      <Button 
                        onClick={() => router.push('/complains/new')} 
                        className="mt-4"
                      >
                        Ajukan Komplain Pertama
                      </Button>
                    </div>
                  ) : (
                    myComplains.map((complain) => (
                      <div key={complain.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="p-2 bg-orange-100 rounded-lg">
                            <AlertTriangle className="h-6 w-6 text-orange-600" />
                          </div>
                          <div>
                            <h4 className="font-medium">{complain.title}</h4>
                            <p className="text-sm text-gray-600">{complain.ticketCode}</p>
                            {complain.asset && (
                              <p className="text-sm text-gray-600">Aset: {complain.asset.name} ({complain.asset.code})</p>
                            )}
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