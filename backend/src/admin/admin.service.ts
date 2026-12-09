import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService implements OnApplicationBootstrap {
  private readonly logger = new Logger(AdminService.name);

  constructor(private readonly prisma: PrismaService) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.ensureAdminUser();
  }

  async ensureAdminUser(): Promise<void> {
    const email = process.env.ADMIN_EMAIL?.trim();
    const password = process.env.ADMIN_PASSWORD;
    const firstName = process.env.ADMIN_NAME?.trim() || 'Admin';
    const lastName = process.env.ADMIN_LAST_NAME?.trim() || 'User';
    if (!email || !password || !firstName || !lastName) {
      this.logger.warn('ADMIN_EMAIL or ADMIN_PASSWORD or ADMIN_NAME or ADMIN_LAST_NAME is missing; skipping default admin creation.');
      return;
    }
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });
    if (existingUser) {
      this.logger.log(`Admin user already exists (${email}).`);
      return;
    }
    const adminRole = await this.prisma.role.upsert({
      where: { name: 'ADMIN' },
      update: {},
      create: {
        name: 'ADMIN',
        description: 'Subol administrator',
      },
    });
    const baseUserName = firstName.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'admin';
    let userName = baseUserName;
    let suffix = 1;
    while (await this.prisma.profile.findUnique({ where: { userName } })) {
      userName = `${baseUserName}_${suffix}`;
      suffix++;
    }
    const passwordHash = await bcrypt.hash(password, 12);
    await this.prisma.user.create({
      data: {
        email,
        passwordHash,
        isActive: true,
        role: {
          connect: { id: adminRole.id },
        },
        profile: {
          create: {
            firstName,
            lastName,
            userName,
          },
        },
      },
    });
    this.logger.log(`Default admin user created (${email}).`);
  }
}
