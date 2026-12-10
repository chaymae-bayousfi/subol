import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ChecklistService } from './checklist.service';
import { UpdateChecklistItemDto } from './dto/update-checklist-item.dto';
import { ChecklistWithProgress } from './checklist.types';

@Injectable()
export class ChecklistProgressService {
  constructor( private readonly prisma: PrismaService, private readonly checklistService: ChecklistService,) {}

  private async checkTrip(tripId: string, userId: string): Promise<void> {
    const trip = await this.prisma.trip.findUnique({
      where: { id: tripId },
      select: {
        id: true,
        creatorId: true,
        participants: {
          where: { userId },
          select: { userId: true},
        },
      },
    });
    if (!trip) {
      throw new NotFoundException(`Trip ${tripId} not found`);
    }
    const isCreator = trip.creatorId === userId;
    const participant = await this.prisma.tripParticipant.findFirst({
        where: {
          tripId: tripId,
          userId: userId,
          status: 'ACCEPTED',
        },
        select: {
          userId: true,
        },
      })
    const isparticipant = Boolean(participant);
    if (!isCreator && !isparticipant) {
      throw new ForbiddenException('Only trip participants can access the checklist');
    }
  }

  async findTripChecklist(tripId: string, userId: string): Promise<ChecklistWithProgress> {
    await this.checkTrip(tripId, userId);
    const checklist = this.checklistService.findAll();
    const progress = await this.prisma.tripChecklistItem.findMany({
      where: { tripId, userId },
    });
    const progressMap = new Map(progress.map((p) => [`${p.categoryId}:${p.itemId}`, p.checked]));
    return {
      warning: checklist.warning,
      lineChecker: checklist.lineChecker.map((category) => ({
        id: category.id,
        category: category.category,
        addedChecks: category.addedChecks.map((item) => ({
          id: item.id,
          label: item.label,
          checked: progressMap.get(`${category.id}:${item.id}`) ?? false,
        })),
      })),
    };
  }

  async updateItem( tripId: string, userId: string, categoryId: number, itemId: string, dto: UpdateChecklistItemDto,) {
    await this.checkTrip(tripId, userId);
    this.checklistService.findItem(categoryId, itemId);
    return this.prisma.tripChecklistItem.upsert({
      where: {
        userId_tripId_categoryId_itemId: { userId, tripId, categoryId, itemId },
      },
      create: { userId, tripId, categoryId, itemId, checked: dto.checked },
      update: { checked: dto.checked },
    });
  }
}
