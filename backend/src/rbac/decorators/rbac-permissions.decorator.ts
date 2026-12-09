import { SetMetadata } from '@nestjs/common';
import { RbacPermission } from '../dto/rbac-permissions.constants';

export const RBAC_PERMISSIONS_KEY = 'rbac_permissions';

export const RbacPermissions = (...permissions: RbacPermission[]) =>
    SetMetadata(RBAC_PERMISSIONS_KEY, permissions);
