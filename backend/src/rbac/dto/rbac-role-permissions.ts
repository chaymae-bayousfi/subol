import { PERMISSIONS } from './rbac-permissions.constants';

export type RbacRole = 'ADMIN' | 'MODERATOR' | 'USER';

export const role_permissions: Record<RbacRole, readonly string[]> = {
    ADMIN: Object.values(PERMISSIONS),
    MODERATOR: [
        PERMISSIONS.USERS_VIEW,
        PERMISSIONS.USER_BAN,
        PERMISSIONS.USERS_EDIT_REGULAR,
        PERMISSIONS.DESTINATIONS_CREATE,
        PERMISSIONS.DESTINATIONS_EDIT,
        PERMISSIONS.DESTINATIONS_DELETE,
        PERMISSIONS.ACTIVITIES_CREATE,
        PERMISSIONS.ACTIVITIES_EDIT,
        PERMISSIONS.ACTIVITIES_DELETE,
        PERMISSIONS.ANALYTICS_VIEW,
    ],
    USER: [],
};