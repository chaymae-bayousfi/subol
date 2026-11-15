import {
	Controller,Get, Post,Param,Delete,Patch,
	UseInterceptors, UploadedFile, BadRequestException, UseGuards
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { DestinationsService } from './destinations.service';
import { createFileInterceptor } from '../files/file-upload.interceptor';



@Controller('destinations')
@UseGuards(JwtAuthGuard) // here we need to use the admin guard so that only admin can access this function
export class DestinationsController {

	constructor (private readonly destinationService : DestinationsService) {}

	@Get()
     findAll(){
         return this.destinationService.findAll();
     }
	@Get(':id')
	findOne(@Param('id') id: string){
		return this.destinationService.findOne(id);
	}

	 ///
@Post('/:destinationId/main-image')
@UseInterceptors(
		createFileInterceptor('public/destinations',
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
		createFileInterceptor('public/destinations',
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

	@Delete(':destinationId/main-image')
			removeImage(@Param('destinationId') destinationId : string)
				{
					return this.destinationService.removeImage(destinationId);
				}

	@Patch(':destinationId/images/:imageId')
	@UseInterceptors(
		createFileInterceptor('public/destinations',
			['image/jpeg',
			'image/png',
			'image/webp',]))
	updateImageFromGallery(@Param('destinationId') destinationId : string, @Param('imageId') imageId : string,@UploadedFile() file: Express.Multer.File)
	{
		return this.destinationService.updateImageFromGallery(destinationId, imageId,file);
		}

	@Delete(':destinationId/images/:imageId')
	removeImageFromGallery(@Param('destinationId') destinationId : string, @Param('imageId') imageId : string)
	{
		return this.destinationService.removeImageFromGallery(destinationId, imageId);
		}


}
