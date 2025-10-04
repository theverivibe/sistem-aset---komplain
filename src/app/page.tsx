'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/stores/auth-store'

export default function Home() {
  const router = useRouter()
  const { isAuthenticated, user } = useAuthStore()

  useEffect(() => {
    if (isAuthenticated && user) {
      // Redirect based on role
      switch (user.role) {
        case 'STAFF_IT':
          router.push('/dashboard/staff-it')
          break
        case 'PRINCIPAL':
          router.push('/dashboard/principal')
          break
        case 'USER':
          router.push('/dashboard/user')
          break
        default:
          router.push('/login')
      }
    } else {
      router.push('/login')
    }
  }, [isAuthenticated, user, router])

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-8 p-4">
      <div className="relative w-24 h-24 md:w-32 md:h-32">
        <img
          src="/logo.svg"
          alt="Z.ai Logo"
          className="w-full h-full object-contain"
        />
      </div>
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">Sistem Aset & Komplain</h1>
        <p className="text-gray-600 mt-2">Mengarahkan ke dashboard...</p>
      </div>
    </div>
  )
}