import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyAuth } from '@/lib/auth'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await verifyAuth(request)
    if (!auth.success || auth.user?.role !== 'STAFF_IT') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await db.user.findUnique({
      where: { id: params.id },
      select: {
        id: true,
        name: true,
        email: true,
        employeeId: true,
        role: true,
        department: true,
        position: true,
        phone: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        assets: {
          select: {
            id: true,
            code: true,
            name: true,
            status: true,
            condition: true,
            assignedAt: true
          }
        },
        reportedComplains: {
          select: {
            id: true,
            ticketCode: true,
            title: true,
            status: true,
            priority: true,
            createdAt: true
          },
          orderBy: { createdAt: 'desc' }
        },
        assignedComplains: {
          select: {
            id: true,
            ticketCode: true,
            title: true,
            status: true,
            priority: true,
            createdAt: true
          },
          orderBy: { createdAt: 'desc' }
        },
        _count: {
          select: {
            assets: true,
            reportedComplains: true,
            assignedComplains: true
          }
        }
      }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    return NextResponse.json(user)
  } catch (error) {
    console.error('Error fetching user:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await verifyAuth(request)
    if (!auth.success || auth.user?.role !== 'STAFF_IT') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, email, employeeId, role, department, position, phone, isActive, password } = body

    // Check if user exists
    const existingUser = await db.user.findUnique({
      where: { id: params.id }
    })

    if (!existingUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Check if email is being changed and if it already exists
    if (email && email !== existingUser.email) {
      const emailExists = await db.user.findUnique({
        where: { email }
      })

      if (emailExists) {
        return NextResponse.json(
          { error: 'Email already exists' },
          { status: 400 }
        )
      }
    }

    // Check if employee ID is being changed and if it already exists
    if (employeeId && employeeId !== existingUser.employeeId) {
      const employeeIdExists = await db.user.findUnique({
        where: { employeeId }
      })

      if (employeeIdExists) {
        return NextResponse.json(
          { error: 'Employee ID already exists' },
          { status: 400 }
        )
      }
    }

    const updateData: any = {}
    if (name !== undefined) updateData.name = name
    if (email !== undefined) updateData.email = email
    if (employeeId !== undefined) updateData.employeeId = employeeId
    if (role !== undefined) updateData.role = role
    if (department !== undefined) updateData.department = department
    if (position !== undefined) updateData.position = position
    if (phone !== undefined) updateData.phone = phone
    if (isActive !== undefined) updateData.isActive = isActive
    if (password !== undefined) updateData.password = password // TODO: Hash password

    const user = await db.user.update({
      where: { id: params.id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        employeeId: true,
        role: true,
        department: true,
        position: true,
        phone: true,
        isActive: true,
        updatedAt: true
      }
    })

    return NextResponse.json(user)
  } catch (error) {
    console.error('Error updating user:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await verifyAuth(request)
    if (!auth.success || auth.user?.role !== 'STAFF_IT') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user exists
    const existingUser = await db.user.findUnique({
      where: { id: params.id }
    })

    if (!existingUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Check if user has assigned assets
    const assignedAssets = await db.asset.count({
      where: { assignedToId: params.id }
    })

    if (assignedAssets > 0) {
      return NextResponse.json(
        { error: 'Cannot delete user with assigned assets' },
        { status: 400 }
      )
    }

    // Check if user has open complains
    const openComplains = await db.complain.count({
      where: {
        OR: [
          { reportedById: params.id, status: { not: 'RESOLVED' } },
          { assignedToId: params.id, status: { not: 'RESOLVED' } }
        ]
      }
    })

    if (openComplains > 0) {
      return NextResponse.json(
        { error: 'Cannot delete user with open complains' },
        { status: 400 }
      )
    }

    await db.user.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: 'User deleted successfully' })
  } catch (error) {
    console.error('Error deleting user:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}