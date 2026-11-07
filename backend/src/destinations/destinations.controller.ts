import {
	Controller, Post, Req,Param,
	UseInterceptors, UploadedFile, BadRequestException, UseGuards
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { DestinationsService } from './destinations.service';
import { createFileInterceptor } from '../files/file-upload.interceptor';



@Controller('destinations')
@UseGuards(JwtAuthGuard) // here we need to use the admin guard so that only admin can access this function
export class DestinationsController {

	constructor (private readonly destinationService : DestinationsService) {}

@Post('/:destinationId/mainimage')
@UseInterceptors(
		createFileInterceptor('destinations',
			['image/jpeg',
			'image/png',
			'image/webp',])
		)
	uploadimage(@Param('destinationId') destinationId : string,@UploadedFile() file: Express.Multer.File)
	{
		if (!file)
		{
			throw new BadRequestException('Please select a file');
		}
		return this.destinationService.uploadimage(destinationId, file);
	}
	@Post('/:destinationId/images')
	@UseInterceptors(
		createFileInterceptor('destinations',
			['image/jpeg',
			'image/png',
			'image/webp',])
		)
	addGalleryImage(@Param('destinationId') destinationId : string,@UploadedFile() file: Express.Multer.File)
	{
		if (!file)
		{
			throw new BadRequestException('Please select a file');
		}
		return this.destinationService.addGalleryImage(destinationId, file);
	}

}
