import { IsEnum } from "class-validator";
import { ParticipantStatus } from "../../generated/prisma/enums";


export class TripParticipanStatustDto {

	@IsEnum(ParticipantStatus)
	status!: ParticipantStatus;

}
