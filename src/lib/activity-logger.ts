import { db } from '@/lib/db'

export interface ActivityLogData {
  action: string
  entity: string
  entityId?: string
  description?: string
  userId: string
}

export class ActivityLogger {
  static async log(data: ActivityLogData) {
    try {
      await db.activityLog.create({
        data: {
          action: data.action,
          entity: data.entity,
          entityId: data.entityId,
          description: data.description || `${data.action} on ${data.entity}`,
          userId: data.userId
        }
      })
    } catch (error) {
      console.error('Failed to log activity:', error)
    }
  }

  static async logUserLogin(userId: string) {
    await this.log({
      action: 'USER_LOGIN',
      entity: 'User',
      entityId: userId,
      description: 'User logged in',
      userId
    })
  }

  static async logUserLogout(userId: string) {
    await this.log({
      action: 'USER_LOGOUT',
      entity: 'User',
      entityId: userId,
      description: 'User logged out',
      userId
    })
  }

  static async logAssetCreated(userId: string, assetId: string, assetName: string) {
    await this.log({
      action: 'ASSET_CREATED',
      entity: 'Asset',
      entityId: assetId,
      description: `Created new asset: ${assetName}`,
      userId
    })
  }

  static async logAssetUpdated(userId: string, assetId: string, assetName: string) {
    await this.log({
      action: 'ASSET_UPDATED',
      entity: 'Asset',
      entityId: assetId,
      description: `Updated asset: ${assetName}`,
      userId
    })
  }

  static async logAssetAssigned(userId: string, assetId: string, assetName: string, assignedToName: string) {
    await this.log({
      action: 'ASSET_ASSIGNED',
      entity: 'Asset',
      entityId: assetId,
      description: `Assigned asset "${assetName}" to ${assignedToName}`,
      userId
    })
  }

  static async logAssetReturned(userId: string, assetId: string, assetName: string) {
    await this.log({
      action: 'ASSET_RETURNED',
      entity: 'Asset',
      entityId: assetId,
      description: `Returned asset: ${assetName}`,
      userId
    })
  }

  static async logComplainCreated(userId: string, complainId: string, ticketCode: string, title: string) {
    await this.log({
      action: 'COMPLAIN_CREATED',
      entity: 'Complain',
      entityId: complainId,
      description: `Created complain ${ticketCode}: ${title}`,
      userId
    })
  }

  static async logComplainUpdated(userId: string, complainId: string, ticketCode: string, title: string) {
    await this.log({
      action: 'COMPLAIN_UPDATED',
      entity: 'Complain',
      entityId: complainId,
      description: `Updated complain ${ticketCode}: ${title}`,
      userId
    })
  }

  static async logComplainResolved(userId: string, complainId: string, ticketCode: string, title: string) {
    await this.log({
      action: 'COMPLAIN_RESOLVED',
      entity: 'Complain',
      entityId: complainId,
      description: `Resolved complain ${ticketCode}: ${title}`,
      userId
    })
  }

  static async logUserCreated(userId: string, targetUserId: string, targetUserName: string) {
    await this.log({
      action: 'USER_CREATED',
      entity: 'User',
      entityId: targetUserId,
      description: `Created new user: ${targetUserName}`,
      userId
    })
  }

  static async logUserUpdated(userId: string, targetUserId: string, targetUserName: string) {
    await this.log({
      action: 'USER_UPDATED',
      entity: 'User',
      entityId: targetUserId,
      description: `Updated user: ${targetUserName}`,
      userId
    })
  }

  static async logUserDeleted(userId: string, targetUserName: string) {
    await this.log({
      action: 'USER_DELETED',
      entity: 'User',
      description: `Deleted user: ${targetUserName}`,
      userId
    })
  }
}