import { NotificationType } from '../../generated/prisma/client';

export class CreateNotificationDto {
  userId: string;
  actorId: string;
  type: NotificationType;
  title: string;
  message: string;
  entityType?: string;
  entityId?: string;
}
