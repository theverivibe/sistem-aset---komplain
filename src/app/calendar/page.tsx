'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/stores/auth-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Calendar } from '@/components/ui/calendar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Calendar as CalendarIcon,
  Clock,
  User,
  Package,
  AlertTriangle,
  CheckCircle,
  Filter,
  RefreshCw,
  Eye,
  ArrowLeft,
  Settings,
  Download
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

interface Activity {
  id: string
  type: 'USER_LOGIN' | 'USER_LOGOUT' | 'ASSET_CREATED' | 'ASSET_UPDATED' | 'ASSET_ASSIGNED' | 'ASSET_RETURNED' | 'COMPLAIN_CREATED' | 'COMPLAIN_UPDATED' | 'COMPLAIN_RESOLVED'
  description: string
  userId: string
  userName: string
  userEmail: string
  userRole: string
  targetId?: string
  targetType?: string
  metadata?: any
  createdAt: string
}

interface CalendarDay {
  date: Date
  activities: Activity[]
}

export default function CalendarPage() {
  const router = useRouter()
  const { user, isAuthenticated, logout } = useAuthStore()
  const [activities, setActivities] = useState<Activity[]>([])
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [filterType, setFilterType] = useState<string>('ALL')
  const [filterUser, setFilterUser] = useState<string>('ALL')
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [calendarData, setCalendarData] = useState<Map<string, Activity[]>>(new Map())

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }

    fetchActivities()
  }, [isAuthenticated, router, filterType, filterUser])

  useEffect(() => {
    processCalendarData()
  }, [activities, currentMonth])

  const fetchActivities = async () => {
    try {
      const params = new URLSearchParams({
        ...(filterType !== 'ALL' && { type: filterType }),
        ...(filterUser !== 'ALL' && { userId: filterUser })
      })

      const response = await fetch(`/api/activities?${params}`)
      if (response.ok) {
        const data = await response.json()
        setActivities(data.activities)
      }
    } catch (error) {
      console.error('Error fetching activities:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await fetchActivities()
    setIsRefreshing(false)
  }

  const processCalendarData = () => {
    const data = new Map<string, Activity[]>()
    
    activities.forEach(activity => {
      const date = new Date(activity.createdAt).toDateString()
      if (!data.has(date)) {
        data.set(date, [])
      }
      data.get(date)?.push(activity)
    })
    
    setCalendarData(data)
  }

  const getActivitiesForDate = (date: Date): Activity[] => {
    const dateStr = date.toDateString()
    return calendarData.get(dateStr) || []
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'USER_LOGIN':
      case 'USER_LOGOUT':
        return <User className="h-4 w-4" />
      case 'ASSET_CREATED':
      case 'ASSET_UPDATED':
      case 'ASSET_ASSIGNED':
      case 'ASSET_RETURNED':
        return <Package className="h-4 w-4" />
      case 'COMPLAIN_CREATED':
      case 'COMPLAIN_UPDATED':
      case 'COMPLAIN_RESOLVED':
        return <AlertTriangle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'USER_LOGIN':
        return 'bg-green-100 text-green-800'
      case 'USER_LOGOUT':
        return 'bg-gray-100 text-gray-800'
      case 'ASSET_CREATED':
        return 'bg-blue-100 text-blue-800'
      case 'ASSET_UPDATED':
        return 'bg-yellow-100 text-yellow-800'
      case 'ASSET_ASSIGNED':
        return 'bg-purple-100 text-purple-800'
      case 'ASSET_RETURNED':
        return 'bg-orange-100 text-orange-800'
      case 'COMPLAIN_CREATED':
        return 'bg-red-100 text-red-800'
      case 'COMPLAIN_UPDATED':
        return 'bg-yellow-100 text-yellow-800'
      case 'COMPLAIN_RESOLVED':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const formatActivityType = (type: string) => {
    return type.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())
  }

  const exportActivities = () => {
    const csvContent = [
      ['Date', 'Type', 'User', 'Description', 'Target'].join(','),
      ...activities.map(activity => [
        new Date(activity.createdAt).toLocaleString(),
        formatActivityType(activity.type),
        `${activity.userName} (${activity.userEmail})`,
        activity.description,
        activity.targetType || ''
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `activities_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const selectedDateActivities = selectedDate ? getActivitiesForDate(selectedDate) : []

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Memuat data aktivitas...</p>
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
                <CalendarIcon className="h-5 w-5" />
                <h1 className="text-xl font-semibold text-gray-900">Kalender Aktivitas</h1>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="sm"
                onClick={exportActivities}
              >
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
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
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Aktivitas</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activities.length}</div>
              <p className="text-xs text-muted-foreground">
                Semua aktivitas tercatat
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Hari Ini</CardTitle>
              <CalendarIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {getActivitiesForDate(new Date()).length}
              </div>
              <p className="text-xs text-muted-foreground">
                Aktivitas hari ini
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Aktivitas Aset</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {activities.filter(a => a.type.startsWith('ASSET_')).length}
              </div>
              <p className="text-xs text-muted-foreground">
                Terkait manajemen aset
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Aktivitas Komplain</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {activities.filter(a => a.type.startsWith('COMPLAIN_')).length}
              </div>
              <p className="text-xs text-muted-foreground">
                Terkait tiket komplain
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Filter Aktivitas</CardTitle>
            <CardDescription>Saring aktivitas berdasarkan jenis dan pengguna</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <div className="flex-1">
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Filter jenis aktivitas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Semua Jenis</SelectItem>
                    <SelectItem value="USER_LOGIN">User Login</SelectItem>
                    <SelectItem value="USER_LOGOUT">User Logout</SelectItem>
                    <SelectItem value="ASSET_CREATED">Aset Dibuat</SelectItem>
                    <SelectItem value="ASSET_UPDATED">Aset Diperbarui</SelectItem>
                    <SelectItem value="ASSET_ASSIGNED">Aset Ditugaskan</SelectItem>
                    <SelectItem value="ASSET_RETURNED">Aset Dikembalikan</SelectItem>
                    <SelectItem value="COMPLAIN_CREATED">Komplain Dibuat</SelectItem>
                    <SelectItem value="COMPLAIN_UPDATED">Komplain Diperbarui</SelectItem>
                    <SelectItem value="COMPLAIN_RESOLVED">Komplain Diselesaikan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {user?.role === 'STAFF_IT' && (
                <div className="flex-1">
                  <Select value={filterUser} onValueChange={setFilterUser}>
                    <SelectTrigger>
                      <SelectValue placeholder="Filter pengguna" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">Semua Pengguna</SelectItem>
                      {Array.from(new Set(activities.map(a => a.userId))).map(userId => {
                        const activity = activities.find(a => a.userId === userId)
                        return (
                          <SelectItem key={userId} value={userId}>
                            {activity?.userName} ({activity?.userEmail})
                          </SelectItem>
                        )
                      })}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Calendar and Activities */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Calendar */}
          <Card>
            <CardHeader>
              <CardTitle>Kalender</CardTitle>
              <CardDescription>Pilih tanggal untuk melihat aktivitas</CardDescription>
            </CardHeader>
            <CardContent>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                month={currentMonth}
                onMonthChange={setCurrentMonth}
                className="rounded-md border"
                modifiers={{
                  hasActivity: (date) => getActivitiesForDate(date).length > 0
                }}
                modifiersStyles={{
                  hasActivity: {
                    backgroundColor: '#fef3c7',
                    fontWeight: 'bold'
                  }
                }}
              />
            </CardContent>
          </Card>

          {/* Selected Date Activities */}
          <Card>
            <CardHeader>
              <CardTitle>
                Aktivitas {selectedDate ? selectedDate.toLocaleDateString('id-ID') : 'Hari Ini'}
              </CardTitle>
              <CardDescription>
                {selectedDateActivities.length} aktivitas ditemukan
              </CardDescription>
            </CardHeader>
            <CardContent>
              {selectedDateActivities.length === 0 ? (
                <p className="text-center text-gray-500 py-8">
                  Tidak ada aktivitas pada tanggal ini
                </p>
              ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {selectedDateActivities.map((activity) => (
                    <div key={activity.id} className="flex items-start gap-3 p-3 border rounded-lg">
                      <div className="p-2 bg-gray-100 rounded-lg">
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge className={getActivityColor(activity.type)}>
                            {formatActivityType(activity.type)}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            {new Date(activity.createdAt).toLocaleTimeString('id-ID')}
                          </span>
                        </div>
                        <p className="text-sm font-medium">{activity.description}</p>
                        <p className="text-xs text-gray-500">
                          Oleh: {activity.userName} ({activity.userEmail})
                        </p>
                        {activity.targetType && (
                          <p className="text-xs text-gray-500">
                            Target: {activity.targetType}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Activities Table */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Aktivitas Terbaru</CardTitle>
            <CardDescription>Daftar aktivitas terakhir dalam sistem</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Waktu</TableHead>
                  <TableHead>Jenis</TableHead>
                  <TableHead>Pengguna</TableHead>
                  <TableHead>Deskripsi</TableHead>
                  <TableHead>Target</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activities.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8">
                      <p className="text-gray-500">Tidak ada aktivitas</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  activities.slice(0, 20).map((activity) => (
                    <TableRow key={activity.id}>
                      <TableCell>
                        <div className="text-sm">
                          {new Date(activity.createdAt).toLocaleDateString('id-ID')}
                        </div>
                        <div className="text-xs text-gray-500">
                          {new Date(activity.createdAt).toLocaleTimeString('id-ID')}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getActivityColor(activity.type)}>
                          <div className="flex items-center gap-1">
                            {getActivityIcon(activity.type)}
                            {formatActivityType(activity.type)}
                          </div>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm font-medium">{activity.userName}</div>
                        <div className="text-xs text-gray-500">{activity.userEmail}</div>
                      </TableCell>
                      <TableCell className="max-w-xs">
                        <p className="text-sm truncate">{activity.description}</p>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-gray-500">
                          {activity.targetType || '-'}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}