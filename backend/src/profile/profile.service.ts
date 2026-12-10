import { PrismaService } from '../prisma/prisma.service';
import { Injectable,NotFoundException, BadRequestException, ForbiddenException} from '@nestjs/common';
import { unlink } from 'fs/promises';
import { basename,extname, join } from 'path';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { DashboardService } from '../dashboard/dashboard.service';
import { PresenceUserService } from '../PresenceUser/presence-user/presence-user.service';


@Injectable()

export class ProfileService {

	constructor(private readonly prisma : PrismaService,
				private readonly dashboardService: DashboardService,
				private readonly presence: PresenceUserService,
	)
	{}


	async getMe(userId: string){
		const user = await this.prisma.profile.findUnique({
			where: {
				userId,
			},
			select: {
				firstName: true,
				lastName: true,
				userName: true,
				bio: true,
				avatarUrl: true,
				location: true,
			},
		});
		if (!user) {
			throw new NotFoundException('Profile not found');
		}
		return {
			...user,
			isOnline: this.presence.isOnline(userId),
		};
	}

	async updateMe(userId: string, dto: UpdateProfileDto){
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

	async getUserProfile(userId: string, currentUserId: string){

		const user = await this.prisma.user.findUnique({
			where: {
				id: userId,
			},
			select: {
				id: true,
				isActive: true,
				profile: {
					select: {
						firstName: true,
						lastName: true,
						userName: true,
						bio: true,
						avatarUrl: true,
						location: true,
					},
				},
			},
		});


		if(!user || !user.isActive || !user.profile)
			throw new NotFoundException('Profile not found');
		if(userId === currentUserId){
			return {
				id: user.id,
				...user.profile,
				isOnline: this.presence.isOnline(user.id),
				friendship: {
					status: "SELF",
					direction: "NONE",
				},
			};
		}

		const friendship = await this.prisma.friendship.findFirst({
			where: {
				OR: [
					{
						senderId: currentUserId,
						receiverId: userId,
					},
					{
						senderId: userId,
						receiverId: currentUserId,
					},
				],
			},
			select: {
				id: true,
				status: true,
				senderId: true,
			},
		});


		return{
			id: user.id,
			...user.profile,
			isOnline: this.presence.isOnline(user.id),
			friendship: {
				friendshipId: friendship?.id ?? null,
				status: friendship?.status ?? "NONE",
				direction: !friendship ? "NONE" : friendship.senderId==currentUserId ? "SENT" : "RECEIVED",
			},
		};

	}

	async getUserProfileStats(userId: string, currentUserId: string){
		await this.getUserProfile(userId, currentUserId);

		return this.dashboardService.getStats(userId);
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
