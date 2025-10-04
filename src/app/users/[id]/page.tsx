'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useAuthStore } from '@/stores/auth-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  ArrowLeft, 
  User, 
  Mail, 
  Phone, 
  Building, 
  Briefcase,
  Shield,
  Calendar,
  Package,
  AlertTriangle,
  CheckCircle,
  Clock,
  Edit,
  UserCheck,
  UserX
} from 'lucide-react'

interface UserDetail {
  id: string
  name: string
  email: string
  employeeId: string
  role: string
  department?: string
  position?: string
  phone?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
  assets: Array<{
    id: string
    code: string
    name: string
    status: string
    condition: string
    assignedAt: string
  }>
  reportedComplains: Array<{
    id: string
    ticketCode: string
    title: string
    status: string
    priority: string
    createdAt: string
  }>
  assignedComplains: Array<{
    id: string
    ticketCode: string
    title: string
    status: string
    priority: string
    createdAt: string
  }>
  _count: {
    assets: number
    reportedComplains: number
    assignedComplains: number
  }
}

export default function UserDetailPage() {
  const router = useRouter()
  const params = useParams()
  const { user, isAuthenticated, logout } = useAuthStore()
  const [userDetail, setUserDetail] = useState<UserDetail | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'STAFF_IT') {
      router.push('/login')
      return
    }

    if (params.id) {
      fetchUserDetail(params.id as string)
    }
  }, [isAuthenticated, user, router, params.id])

  const fetchUserDetail = async (userId: string) => {
    try {
      const response = await fetch(`/api/users/${userId}`)
      if (response.ok) {
        const data = await response.json()
        setUserDetail(data)
      } else if (response.status === 404) {
        router.push('/users')
      }
    } catch (error) {
      console.error('Error fetching user detail:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'STAFF_IT': return 'bg-purple-100 text-purple-800'
      case 'PRINCIPAL': return 'bg-blue-100 text-blue-800'
      case 'USER': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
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

  const getComplainStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN': return 'bg-red-100 text-red-800'
      case 'IN_PROGRESS': return 'bg-yellow-100 text-yellow-800'
      case 'RESOLVED': return 'bg-green-100 text-green-800'
      case 'CLOSED': return 'bg-gray-100 text-gray-800'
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Memuat detail pengguna...</p>
        </div>
      </div>
    )
  }

  if (!userDetail) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Pengguna tidak ditemukan</p>
          <Button onClick={() => router.push('/users')} className="mt-4">
            Kembali ke Daftar Pengguna
          </Button>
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
                onClick={() => router.push('/users')}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Kembali
              </Button>
              <div className="flex items-center gap-2">
                <User className="h-5 w-5" />
                <h1 className="text-xl font-semibold text-gray-900">Detail Pengguna</h1>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push(`/users/${userDetail.id}/edit`)}
              >
                <Edit className="h-4 w-4 mr-2" />
                Edit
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
        {/* User Info Card */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 rounded-full">
                  <User className="h-8 w-8 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-2xl">{userDetail.name}</CardTitle>
                  <CardDescription className="text-lg">{userDetail.email}</CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={getRoleColor(userDetail.role)}>
                  <Shield className="h-3 w-3 mr-1" />
                  {userDetail.role}
                </Badge>
                <Badge variant={userDetail.isActive ? "default" : "secondary"}>
                  {userDetail.isActive ? (
                    <div className="flex items-center gap-1">
                      <UserCheck className="h-3 w-3" />
                      Aktif
                    </div>
                  ) : (
                    <div className="flex items-center gap-1">
                      <UserX className="h-3 w-3" />
                      Tidak Aktif
                    </div>
                  )}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <Mail className="h-5 w-5 text-gray-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium">{userDetail.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <User className="h-5 w-5 text-gray-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">ID Karyawan</p>
                  <p className="font-medium">{userDetail.employeeId}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <Building className="h-5 w-5 text-gray-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Departemen</p>
                  <p className="font-medium">{userDetail.department || '-'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <Briefcase className="h-5 w-5 text-gray-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Posisi</p>
                  <p className="font-medium">{userDetail.position || '-'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <Phone className="h-5 w-5 text-gray-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Telepon</p>
                  <p className="font-medium">{userDetail.phone || '-'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <Calendar className="h-5 w-5 text-gray-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Bergabung</p>
                  <p className="font-medium">
                    {new Date(userDetail.createdAt).toLocaleDateString('id-ID')}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Aset</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{userDetail._count.assets}</div>
              <p className="text-xs text-muted-foreground">
                Aset yang ditugaskan
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Komplain Dilaporkan</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{userDetail._count.reportedComplains}</div>
              <p className="text-xs text-muted-foreground">
                Total komplain yang dibuat
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Komplain Ditugaskan</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{userDetail._count.assignedComplains}</div>
              <p className="text-xs text-muted-foreground">
                Komplain untuk ditangani
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Tabs */}
        <Tabs defaultValue="assets" className="space-y-4">
          <TabsList>
            <TabsTrigger value="assets">Aset ({userDetail._count.assets})</TabsTrigger>
            <TabsTrigger value="reported">Komplain Dilaporkan ({userDetail._count.reportedComplains})</TabsTrigger>
            <TabsTrigger value="assigned">Komplain Ditugaskan ({userDetail._count.assignedComplains})</TabsTrigger>
          </TabsList>

          <TabsContent value="assets">
            <Card>
              <CardHeader>
                <CardTitle>Aset yang Ditugaskan</CardTitle>
                <CardDescription>Daftar aset yang saat ini ditugaskan kepada pengguna</CardDescription>
              </CardHeader>
              <CardContent>
                {userDetail.assets.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">Tidak ada aset yang ditugaskan</p>
                ) : (
                  <div className="space-y-4">
                    {userDetail.assets.map((asset) => (
                      <div key={asset.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="p-2 bg-blue-100 rounded-lg">
                            <Package className="h-6 w-6 text-blue-600" />
                          </div>
                          <div>
                            <h4 className="font-medium">{asset.name}</h4>
                            <p className="text-sm text-gray-600">{asset.code}</p>
                            <p className="text-sm text-gray-600">
                              Ditugaskan: {new Date(asset.assignedAt).toLocaleDateString('id-ID')}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={getStatusColor(asset.status)}>
                            {asset.status}
                          </Badge>
                          <Badge variant="outline">
                            {asset.condition}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reported">
            <Card>
              <CardHeader>
                <CardTitle>Komplain yang Dilaporkan</CardTitle>
                <CardDescription>Daftar komplain yang dibuat oleh pengguna</CardDescription>
              </CardHeader>
              <CardContent>
                {userDetail.reportedComplains.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">Tidak ada komplain yang dilaporkan</p>
                ) : (
                  <div className="space-y-4">
                    {userDetail.reportedComplains.map((complain) => (
                      <div key={complain.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="p-2 bg-orange-100 rounded-lg">
                            <AlertTriangle className="h-6 w-6 text-orange-600" />
                          </div>
                          <div>
                            <h4 className="font-medium">{complain.title}</h4>
                            <p className="text-sm text-gray-600">{complain.ticketCode}</p>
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
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="assigned">
            <Card>
              <CardHeader>
                <CardTitle>Komplain yang Ditugaskan</CardTitle>
                <CardDescription>Daftar komplain yang ditugaskan kepada pengguna untuk penanganan</CardDescription>
              </CardHeader>
              <CardContent>
                {userDetail.assignedComplains.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">Tidak ada komplain yang ditugaskan</p>
                ) : (
                  <div className="space-y-4">
                    {userDetail.assignedComplains.map((complain) => (
                      <div key={complain.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="p-2 bg-blue-100 rounded-lg">
                            <Clock className="h-6 w-6 text-blue-600" />
                          </div>
                          <div>
                            <h4 className="font-medium">{complain.title}</h4>
                            <p className="text-sm text-gray-600">{complain.ticketCode}</p>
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
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}