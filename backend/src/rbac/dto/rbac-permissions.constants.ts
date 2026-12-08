export const PERMISSIONS = {
  USERS_VIEW: 'users.view',
  USERS_EDIT: 'users.edit',
  USERS_EDIT_REGULAR: 'users.edit.regular',
  USER_DELETE:'user.delete',
  USER_BAN:'user.ban',
  ROLES_MANAGE: 'roles.manage',
  PROFILE_EDIT: 'profile.edit',
  DESTINATIONS_CREATE: 'destinations.create',
  DESTINATIONS_EDIT: 'destinations.edit',
  DESTINATIONS_DELETE: 'destinations.delete',
  ACTIVITIES_CREATE: 'activities.create',
  ACTIVITIES_EDIT: 'activities.edit',
  ACTIVITIES_DELETE: 'activities.delete',
  ANALYTICS_VIEW: 'analytics.view',
} as const;

export type RbacPermission =
    typeof PERMISSIONS[keyof typeof PERMISSIONS];