import { IsEnum} from "class-validator";
import { CommunityRequestStatus } from "../../generated/prisma/enums";


export class HandleCommunityRequestDto {

	@IsEnum(CommunityRequestStatus)
	status : CommunityRequestStatus;
}
