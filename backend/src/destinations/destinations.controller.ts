import {
	Controller,Get, Query,Body, Post,Param,Delete,Patch, DefaultValuePipe, ParseIntPipe,
	UseInterceptors, UploadedFile, BadRequestException, UseGuards
} from '@nestjs/common';
 import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { DestinationsService } from './destinations.service';
import { createFileInterceptor } from '../files/file-upload.interceptor';
import { RbacPermissionsGuard } from '../rbac/guards/rbac-permissions.guard';
import { RbacPermissions } from '../rbac/decorators/rbac-permissions.decorator';
import { PERMISSIONS } from '../rbac/dto/rbac-permissions.constants';
import { CreateDestinationDto } from './dto/create-destination.dto';
import { UpdateDestinationDto } from './dto/update-destination.dto';


@Controller('destinations')
 @UseGuards(JwtAuthGuard, RbacPermissionsGuard) // here we need to use the admin guard so that only admin can access this function
export class DestinationsController {

	constructor (private readonly destinationService : DestinationsService) {}

	@Get()
     findAll(
		@Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
		@Query('limit', new DefaultValuePipe(6), ParseIntPipe) limit:number,
		@Query('search') search?: string,
		@Query('activity') activity?: string,
		@Query('direction') direction?: string,
		@Query('season') season?: string,
		@Query('sortBy') sortBy?: string,	
	){
         return this.destinationService.findAll(search, page, limit, activity, direction, season, sortBy);
    }

	@Get('for-trip')
	findAllDestinations(){
		return this.destinationService.findAllDestination();
	}
	@Get(':id')
	findOne(@Param('id') id: string){
		return this.destinationService.findOne(id);
	}

	@Post()
	@RbacPermissions(PERMISSIONS.DESTINATIONS_CREATE)
	CreateDestination(@Body() dto: CreateDestinationDto){
		return this.destinationService.createDestination(dto);
	}

	@Patch(':id')
	@RbacPermissions(PERMISSIONS.DESTINATIONS_EDIT)
	UpdateDestination(@Param('id') id:string , @Body() dto: UpdateDestinationDto){
		return this.destinationService.updateDestination(id, dto);
	}

	@Delete(':id')
	@RbacPermissions(PERMISSIONS.DESTINATIONS_DELETE)
	DeleteDestination(@Param('id') id: string){
		return this.destinationService.deleteDestination(id);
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
