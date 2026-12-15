import { PrismaService } from '../prisma/prisma.service';
import { Injectable,NotFoundException, BadRequestException, ConflictException} from '@nestjs/common';
import { extname } from 'path';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { DashboardService } from '../dashboard/dashboard.service';
import { PresenceUserService } from '../PresenceUser/presence-user/presence-user.service';
import { StorageService } from '../storage/storage.service';

@Injectable()

export class ProfileService {

	constructor(private readonly prisma : PrismaService,
				private readonly dashboardService: DashboardService,
				private readonly presence: PresenceUserService,
				private readonly storageService : StorageService,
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
			await this.storageService.removeUploadedFile(file.path);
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
			await this.storageService.removeUploadedFile(file.path);
			throw new NotFoundException('user Not Found');
		}
		if (!user.profile)
		{
			await this.storageService.removeUploadedFile(file.path);
			throw new NotFoundException('profile Not Found');
		}

		const old_avatar = user.profile.avatarUrl;
		const imageUrl = `/uploads/avatars/${file.filename}`;
		let updateAvatar;
		try {
			 	const {count} = await this.prisma.profile.updateMany(
				{
					where : {
						userId : requesterId,
						avatarUrl : old_avatar,
					},
					data : {
						avatarUrl : imageUrl,
					},
				});
				if (count === 0)
				{
					throw new ConflictException('Your avatar was changed at the same time, please try again');
				}
				updateAvatar = {userId : requesterId, avatarUrl : imageUrl};
		}
		catch(error)
		{
			await this.storageService.removeUploadedFile(file.path);
			throw error;
		}


		if (old_avatar?.startsWith('/uploads/avatars/')) {
			try {
					await this.storageService.removeByStoragePath(old_avatar);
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

		const avatarPath = user.profile.avatarUrl;

		const {count}= await this.prisma.profile.updateMany(
			{
				where : {
					id : user.profile.id,
					avatarUrl : avatarPath,
				},
					data : {
						avatarUrl : null,
					},
				},
		);
		if (count === 0)
		{
			throw new ConflictException('Your avatar was changed at the same time, please try again');
		}
		const updated = await this.prisma.profile.findUniqueOrThrow({where : {id : user.profile.id}});
		try{
		
			await this.storageService.removeByStoragePath(avatarPath);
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
