import { Injectable, NotFoundException, BadRequestException, ForbiddenException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PresenceGateway } from '../PresenceUser/presence-user/presence.gateway';
import { UpdateProfileDto } from '../profile/dto/update-profile.dto';
import { basename,extname, join } from 'path';
import { unlink } from 'fs/promises';
@Injectable()
export class UsersService {

    constructor(private prisma: PrismaService,private pres: PresenceGateway,) {}
    
    async getstats(){
        const [users, destinations, activities, trips] = await Promise.all([
            this.prisma.user.count(),
            this.prisma.destination.count(),
            this.prisma.activity.count(),
            this.prisma.trip.count(),
        ]);
        return {
            TotalUsers: users,
            Destinations: destinations,
            Activities: activities,
            TotalTrips: trips,
        };
    }

    async userManagementstats(){
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setUTCHours(0, 0, 0, 0);
        sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 7 + 1);
        const [users, activeusers, newusers, adminusers] = await Promise.all([
            this.prisma.user.count({
                where:{role:{name: 'USER'}}
            }),
            this.prisma.user.count({
            where: { isActive: true },
            }),
            this.prisma.user.count({
                where:{ createdAt:{gte : sevenDaysAgo}}
            }),
            this.prisma.user.count({
                where: {role:{name:'ADMIN'}}
            }),
        ]);
        return{
            TotalUsers: users,
            NewUsers: newusers,
            ActiveUsers: activeusers,
            TotalAdminUsers: adminusers,
        };
    }

    async profilecontent(){
        return await this.prisma.user.findMany({
            select:{
                id: true,
                profile: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        userName: true,
                        bio: true,
                        location: true,
                        avatarUrl: true,
                    }
                },
                isActive: true,
                email:true,
                role: {
                   select: {
                        name: true,
                   },
                },
                createdAt: true,
                updatedAt: true,
            },
            orderBy:{
                createdAt: 'desc'
            },
        });
    }

    async usersProfiles(search?: string) {
        const trimmedSearch = search?.trim();
        const terms = trimmedSearch ? trimmedSearch.split(/\s+/) : [];
        return await this.prisma.user.findMany({
            where: {
                isActive: true,
                ...(terms.length
                    ? {
                        AND: terms.map((term) => ({
                            profile: {
                                OR: [
                                    { firstName: { contains: term, mode: 'insensitive' } },
                                    { lastName: { contains: term, mode: 'insensitive' } },
                                    { userName: { contains: term, mode: 'insensitive' } },
                                ],
                            },
                        })),
                    }
                    : {}),
            },
            select: {
            id: true,
            profile: {
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    userName: true,
                    avatarUrl: true,
                },
            },
            },
            orderBy: {
                createdAt: 'desc',
            },
            take: 10,
        });
    }

    async removeUser(id: string, currentUserId: string) {
        try {
        if (id === currentUserId) {
            throw new ForbiddenException('You cannot delete your own account');
        }
        const user = await this.prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                role: {
                    select: {
                        name: true,
                    },
                },
            },
        });
        if (!user) {
            throw new NotFoundException('User not found');
        }
        if (user.role.name === 'ADMIN') {
            throw new ForbiddenException('Admin users cannot be deleted');
        }
        await this.prisma.user.delete({
            where: { id },
        });
        return {
            message: 'User deleted successfully',
        };
        } catch (error) {
        console.error('DELETE USER ERROR:', error);
        if (error instanceof NotFoundException || error instanceof ForbiddenException) {
            throw error;
        }
        throw new InternalServerErrorException(
            'Failed to delete user',
        );
        }
    }
    async isActive(id: string, currentUserId: string) {
        try {
        if (id === currentUserId) {
            throw new ForbiddenException('You cannot change your own status');
        }
        const user = await this.prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                isActive: true,
                role: {
                    select: {
                        name: true,
                    },
                },
            },
        });
        if (!user) {
            throw new NotFoundException('User not found');
        }
        if (user.role.name === 'ADMIN') {
            throw new ForbiddenException('Admin users cannot be deactivated');
        }
        const updatedUser = await this.prisma.user.update({
            where: { id },
            data: {
                isActive: !user.isActive,
            },
            select: {
                id: true,
                email: true,
                isActive: true,
                role: {
                    select: {
                        name: true,
                    },
                },
            },
        });
        if (!updatedUser.isActive) {
            await this.prisma.session.deleteMany({
                where: { userId: id },
            });
            this.pres.disconnectUser(id);
        }
        return {
            message: updatedUser.isActive
                ? 'User activated successfully'
                : 'User deactivated successfully',
            user: updatedUser,
        };
        } catch (error) {
            if (error instanceof NotFoundException || error instanceof ForbiddenException) {
                throw error;
            }
            throw error;
        }
    }


    async updateUser(userId: string, dto: UpdateProfileDto){
        const profile = await this.prisma.profile.findUnique({
            where: {
                userId
            },
        });
        if(!profile)
            throw new NotFoundException('Profile not found');

        return this.prisma.profile.update({
            where: {userId},
            data: {
                firstName: dto.firstName,
                lastName: dto.lastName,
                userName: dto.userName,
                location: dto.location,
                bio: dto.bio,
            },
            select: {
                firstName: true,
                lastName: true,
                userName: true,
                location: true,
                bio: true,
            },
        });
    }

    private async removeFile(filePath : string)
	{
		try{
			await unlink(filePath);
		}
		catch(error)
		{
			if ((error as NodeJS.ErrnoException).code !== 'ENOENT')
			{
				throw error;
			}
		}
	}
	private getFullPath(storagePath : string) : string | null {
        if (storagePath.startsWith('https://') || storagePath.startsWith('http://'))
        {
            return null;
        }
        if (!storagePath.startsWith('/uploads/avatars/'))
        {
            throw new BadRequestException('Invalid avatar path');
        }
        const filename = basename(storagePath);
        return join(process.cwd(), 'uploads', 'public','avatars', filename);
    }
	private async validateFileSignature(file  : Express.Multer.File)
    {
        const extension = extname(file.originalname).toLowerCase();

        const {fileTypeFromFile} = await import('file-type');

        const detectedType = await fileTypeFromFile(file.path);

        const allowedTypes: Record<string, string[]> = {
            'image/jpeg' : ['.jpg', '.jpeg'],
            'image/png' : ['.png'],
            'image/webp': ['.webp'],
        };

        if (!detectedType)
        {
            throw new BadRequestException('Unsupported or invalid image format');
        }

        const allowedExtensions = allowedTypes[detectedType.mime];

        if (!allowedExtensions || !allowedExtensions.includes(extension)) {
            throw new BadRequestException('Invalid image format');
        }

        return detectedType.mime;

    }

	async uploadAvatar(requesterId	: string, file : Express.Multer.File)
	{
		try{
			await this.validateFileSignature(file);
		}
		catch(error)
		{
			await this.removeFile(file.path);
			throw error;
		}


		const	user = await this.prisma.user.findUnique(
			{
				where : {id : requesterId},
				select :{
					id :   true,
					profile : {
						select : {
							id : true,
							userId : true,
							avatarUrl : true,
						},
					},
				},
			});
		if (!user)
		{
			await this.removeFile(file.path);
			throw new NotFoundException('user Not Found');
		}
		if (!user.profile)
		{
			await this.removeFile(file.path);
			throw new NotFoundException('profile Not Found');
		}

		const old_avatar = user.profile.avatarUrl;
		const imageUrl = `/uploads/avatars/${file.filename}`;
		let updateAvatar;
		try {
			 	updateAvatar = await this.prisma.profile.update(
				{
					where : {userId : requesterId},
					data : {
						avatarUrl : imageUrl,
					},
					select : {
						userId : true,
						avatarUrl : true,
					},
			});
		}
		catch(error)
		{
			await this.removeFile(file.path);
			throw error;
		}


		if (old_avatar?.startsWith('/uploads/avatars/')) {
			try {
				const avatarPath = this.getFullPath(old_avatar);
				if (avatarPath)
				{
					await this.removeFile(avatarPath);
				}
			} catch (error) {
				console.error('Could not delete previous avatar', error);
			}
		}
		return {
			message : 'Avatar uploaded successfully',
			updateAvatar,
		}
	}


	async removeAvatar(requesterId : string)
	{

		const	user = await this.prisma.user.findUnique(
			{
				where : {id : requesterId},
				select :{
					id : true,
					profile : {
						select : {
							id : true,
							userId : true,
							avatarUrl : true,
						},
					},
				},
			});
		if (!user)
		{
			throw new NotFoundException('user Not Found');
		}
		if (!user.profile)
		{
			throw new NotFoundException('profile Not Found');
		}
		if (!user.profile.avatarUrl)
		{
			throw new BadRequestException('This user has no avatar');
		}

		const avatarPath = this.getFullPath(user.profile.avatarUrl);

		if (user.id !== requesterId)
		{
			throw new ForbiddenException('You cannot remove this user avatar');
		}

		const updated = await this.prisma.profile.update(
			{
				where : {
					id : user.profile.id},
					data : {
						avatarUrl : null,
					},
				},
		);

		try{
			if (avatarPath)
			{
				await this.removeFile(avatarPath);
			}
		}
		catch(error)
		{
			console.error('Could not remove the avatar image from the storage:', error);
		}

		return ({
			message : 'image removed successfully',
			updated,
		});

	}
}
