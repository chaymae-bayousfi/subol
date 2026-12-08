import { IsEnum } from "class-validator";
import { ParticipantStatus } from "../../generated/prisma/enums";


export class CreateTripParticipantDto {


	@IsEnum(ParticipantStatus)
	status!: ParticipantStatus;

}
