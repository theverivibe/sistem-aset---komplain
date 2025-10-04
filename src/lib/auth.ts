import { NextRequest } from 'next/server'
import jwt from 'jsonwebtoken'
import { db } from '@/lib/db'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

export interface AuthResult {
  success: boolean
  user?: {
    id: string
    email: string
    name: string | null
    employeeId: string
    role: 'STAFF_IT' | 'PRINCIPAL' | 'USER'
    department: string | null
    position: string | null
    phone: string | null
    isActive: boolean
  }
  error?: string
}

export async function verifyAuth(request: NextRequest): Promise<AuthResult> {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return { success: false, error: 'No token provided' }
    }

    const token = authHeader.substring(7) // Remove 'Bearer ' prefix

    // Verify JWT token
    const decoded = jwt.verify(token, JWT_SECRET) as any
    if (!decoded || !decoded.id) {
      return { success: false, error: 'Invalid token' }
    }

    // Get user from database
    const user = await db.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        email: true,
        name: true,
        employeeId: true,
        role: true,
        department: true,
        position: true,
        phone: true,
        isActive: true,
      }
    })

    if (!user) {
      return { success: false, error: 'User not found' }
    }

    if (!user.isActive) {
      return { success: false, error: 'User is not active' }
    }

    return { success: true, user }
  } catch (error) {
    console.error('Auth verification error:', error)
    return { success: false, error: 'Token verification failed' }
  }
}

export function generateToken(payload: any): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' })
}