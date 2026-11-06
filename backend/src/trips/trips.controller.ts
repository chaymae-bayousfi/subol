import { Body, Controller, Post, Get, Param, Patch, Delete, Req} from '@nestjs/common';
import { CreateTripDto } from './dto/create-trip.dto';
import { TripsService } from './trips.service';
import { UpdateTripDto } from './dto/update-trip.dto';
import type {AuthenticatedRequest} from "../auth/authenticated-request.interface";
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { randomUUID } from 'crypto';
import { extname, join } from 'path';
import { mkdirSync } from 'fs';
import { BadRequestException , UseInterceptors, UploadedFile} from '@nestjs/common';


const uploadDirectory = join(process.cwd(), 'uploads', 'covers');

mkdirSync(uploadDirectory, { recursive: true });


@Controller('trips')
@UseGuards(JwtAuthGuard)
export class TripsController {

	constructor( private readonly tripsService : TripsService) {}


	@Post()
	create(@Body() createTripDto : CreateTripDto,  @Req() request : AuthenticatedRequest ) {
		return this.tripsService.create(createTripDto, request.user!.id);
	}

	@Post(':id/cover')
	@UseInterceptors(
			FileInterceptor('file', {
				storage: diskStorage({
					destination: uploadDirectory,
					filename: (_req, file, callback) => {
						const extension = extname(file.originalname).toLowerCase();
						callback(null, `${randomUUID()}${extension}`);
					},
				}),
				limits: {
					fileSize: 5 * 1024 * 1024,
				},
				fileFilter: (_req, file, callback) => {
					const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
					if (!allowedTypes.includes(file.mimetype)) {
						return callback(
							new BadRequestException('Unsupported file type'), false,
						);
					}

					callback(null, true);
				},
			}),
		)
		uploadCover(@Param('id') tripId : string,
					@UploadedFile() file: Express.Multer.File, @Req() request: AuthenticatedRequest)
		{
			if (!file)
			{
				throw new BadRequestException('Please select a file');
			}
			return this.tripsService.uploadCover(tripId, file, request.user!.id);
		}





	@Get()
	getTrips() {
		return this.tripsService.findAll();
	}

	@Get(':id')
	findOne(@Param('id') id: string) {
		return this.tripsService.findOne(id);
	}

	@Patch(':id')
	update(@Param('id') id : string, @Body() updateTripDto : UpdateTripDto, @Req() request : AuthenticatedRequest ) {
		return this.tripsService.update(id, updateTripDto, request.user!.id);
	}

	@Delete(':id')
	remove(@Param('id') id : string, @Req() request : AuthenticatedRequest ) {
		return this.tripsService.remove(id, request.user!.id);
	}

}
