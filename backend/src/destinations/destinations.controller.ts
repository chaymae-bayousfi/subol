import {
	Controller,Get, Query,Body, Post,Param,Delete,Patch,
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
import { paginationQueryDto } from './dto/pagination_destination.dto';
import { ParseUUIDPipe } from '@nestjs/common';


@Controller('destinations')
 @UseGuards(JwtAuthGuard, RbacPermissionsGuard) 
export class DestinationsController {

	constructor (private readonly destinationService : DestinationsService) {}

	@Get()
     findAll(@Query() query: paginationQueryDto){
		 return this.destinationService.findAll(
			query.search,
			query.page,
			query.limit,
			query.activity,
			query.region,
			query.season,
			query.sortBy);

	 }

	@Get('for-trip')
	findAllDestinations(){
		return this.destinationService.findAllDestination();
	}
	@Get(':id')
	findOne(@Param('id', ParseUUIDPipe) id: string){
		return this.destinationService.findOne(id);
	}

	@Post()
	@RbacPermissions(PERMISSIONS.DESTINATIONS_CREATE)
	CreateDestination(@Body() dto: CreateDestinationDto){
		return this.destinationService.createDestination(dto);
	}

	@Patch(':id')
	@RbacPermissions(PERMISSIONS.DESTINATIONS_EDIT)
	UpdateDestination(@Param('id', ParseUUIDPipe) id:string , @Body() dto: UpdateDestinationDto){
		return this.destinationService.updateDestination(id, dto);
	}

	@Delete(':id')
	@RbacPermissions(PERMISSIONS.DESTINATIONS_DELETE)
	DeleteDestination(@Param('id', ParseUUIDPipe) id: string){
		return this.destinationService.deleteDestination(id);
	}

	@Post('/:destinationId/main-image')
	@RbacPermissions(PERMISSIONS.DESTINATIONS_EDIT)

	@UseInterceptors(
		createFileInterceptor('public/destinations',
			['image/jpeg',
			'image/png',
			'image/webp',])
		)
	uploadimage(@Param('destinationId', ParseUUIDPipe) destinationId : string,@UploadedFile() file: Express.Multer.File)
	{
		if (!file)
		{
			throw new BadRequestException('Please select a file');
		}
		return this.destinationService.uploadimage(destinationId, file);
	}
	@Post('/:destinationId/images')
	@RbacPermissions(PERMISSIONS.DESTINATIONS_EDIT)
	@UseInterceptors(
		createFileInterceptor('public/destinations',
			['image/jpeg',
			'image/png',
			'image/webp',])
		)
	addGalleryImage(@Param('destinationId', ParseUUIDPipe) destinationId : string,@UploadedFile() file: Express.Multer.File)
	{
		if (!file)
		{
			throw new BadRequestException('Please select a file');
		}
		return this.destinationService.addGalleryImage(destinationId, file);
	}

	@Delete(':destinationId/main-image')
	@RbacPermissions(PERMISSIONS.DESTINATIONS_EDIT)


			removeImage(@Param('destinationId', ParseUUIDPipe) destinationId : string)
				{
					return this.destinationService.removeImage(destinationId);
				}

	@Patch(':destinationId/images/:imageId')
	@RbacPermissions(PERMISSIONS.DESTINATIONS_EDIT)
	@UseInterceptors(
		createFileInterceptor('public/destinations',
			['image/jpeg',
			'image/png',
			'image/webp',]))
	updateImageFromGallery(@Param('destinationId', ParseUUIDPipe) destinationId : string, @Param('imageId', ParseUUIDPipe) imageId : string,@UploadedFile() file: Express.Multer.File)
	{
		return this.destinationService.updateImageFromGallery(destinationId, imageId,file);
		}

	@Delete(':destinationId/images/:imageId')
	@RbacPermissions(PERMISSIONS.DESTINATIONS_EDIT)


	removeImageFromGallery(@Param('destinationId', ParseUUIDPipe) destinationId : string, @Param('imageId', ParseUUIDPipe) imageId : string)
	{
		return this.destinationService.removeImageFromGallery(destinationId, imageId);
		}


}
