import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getGrowth(period: number) {
    const start = new Date();
    start.setUTCHours(0, 0, 0, 0);
    start.setUTCDate(start.getUTCDate() - period + 1);
    const [users, trips] = await Promise.all([
      this.prisma.user.findMany({
        where: { createdAt: { gte: start } },
        select: { createdAt: true },
      }),
      this.prisma.trip.findMany({
        where: { createdAt: { gte: start } },
        select: { createdAt: true },
      }),
    ]);
    const formatData = (records: { createdAt: Date }[]) => {
      const counts: Record<string, number> = {};
      for (let i = 0; i < period; i++) {
        const date = new Date(start);
        date.setUTCDate(start.getUTCDate() + i);
        counts[date.toISOString().slice(0, 10)] = 0;
      }
      records.forEach(({ createdAt }) => {
        const day = createdAt.toISOString().slice(0, 10);
        if (day in counts) counts[day]++;
      });
      return Object.entries(counts).map(([date, count]) => ({
        day: new Date(date + 'T00:00:00Z').toLocaleDateString('en', {
          weekday: 'short',
          timeZone: 'UTC',
        }),
        count,
      }));
    };
    return {
      users: formatData(users),
      trips: formatData(trips),
    };
  }
}