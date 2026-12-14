
import type { AuthenticatedRequest } from './../auth/authenticated-request.interface';
import {
	Controller, Param, Req, Get,Delete,
	 UseGuards,
	StreamableFile,ParseUUIDPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { FilesService } from './files.service';




@Controller('posts/:postId/files')
@UseGuards(JwtAuthGuard)
export class PostFilesController {
	constructor(
		private readonly filesService: FilesService,
	) {}

	@Get(':fileId')
	async getPostFile(@Param('postId',ParseUUIDPipe) postId: string, @Param('fileId', ParseUUIDPipe) fileId: string,@Req() request: AuthenticatedRequest): Promise<StreamableFile> {
		const file = await this.filesService.getPostFile(postId,fileId,request.user!.id);

		return this.filesService.streamFile(
			file.storagePath,
			file.mimeType,
		);
	}
	@Delete(':fileId')
		removeFile(@Param('postId', ParseUUIDPipe) postId: string, @Param('fileId') fileId : string,@Req() request: AuthenticatedRequest)
		{
			return this.filesService.removePostFile(postId,fileId, request.user!.id);
		}
}
