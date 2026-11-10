import StepIndicator from "./StepIndicator";
import TripInformationForm from "./TripInformationForm";
import type { CreateTripFormData, TripInfoField} from "../types/trip";
import backgroundForm from "../../../images/backgroundForm.jpeg";
//import camping from "../../../images/camping.jpeg"




interface CreateTripFormProps{
	currentSteps : number;
	formData : CreateTripFormData;
	onChange : (
		field: TripInfoField,
		value: string | number | null
	) => void;
	onNext : () => void;
	onBack : ()=> void;
}



export default function CreateTripForm(
	{
	currentSteps,
	formData,
	onChange,
	onNext,
	onBack,
	}: CreateTripFormProps)
	{


	const renderStep = () =>{

		switch(currentSteps)
		{
			case 1 :
				return (
				<>
					<h2 className="font-serif text-2xl text-[#e1e3e1]">
						Tell us about your trip
					</h2>
					<br></br>
					<TripInformationForm formData={formData} onChange={onChange} />
					{/* <p className="mt-2 text-sm text-[#8c928c]">
						Start with the essential details of your expedition.
					</p> */}
				</>
				);
			case 2 :
				return (
					<div>
						<h2 className="font-serif text-2xl text-[#e1e3e1]">
							Plan your itinerary
						</h2>
						<p className="mt-2 text-sm text-[#8c928c]">
							Organize your distination and activities.
						</p>
					</div>
				);
			case 3 :
				return (
					<div>
						<h2 className="font-serif text-2xl text-[#e1e3e1]">
							Your trip cover
						</h2>
						<p className="mt-2 text-sm text-[#8c928c">
							Add a beautiful cover image and review your trip.
						</p>
					</div>
				);
			default:
				return null;
		}
	};

	return (
		<div>
			<StepIndicator currentStep={currentSteps} />

			<div

			//className="min-h-64 rounded-2xl border border-[#424843]/70 bg-linear-to-br from-[#1d201f] to-[#191c1b] p-6 shadow-2xl shadow-black/20 sm:p-10">
			//className="min-h-64 rounded-2xl border border-[#424843]/60 bg-[#141717] p-6 shadow-2xl shadow-black/20 sm:p-10">
			className="relative isolate min-h-64 overflow-hidden rounded-2xl border border-[#424843]/70 p-6 shadow-2xl shadow-black/30 sm:p-10"
			style={{
				backgroundImage: `url(${backgroundForm})`,
				backgroundSize: "cover",
				backgroundPosition: "center",
			}}
			>
			{renderStep()}
			</div>

			<div className="mt-8 flex items-center justify-between">
				<button type="button"
						onClick={onBack}
						disabled={currentSteps == 1}
						className="rounded-lg border border-[#424843] px-5 py-3 text-sm font-medium
									text-[#e1e3e1] transition hover:bg-[#282b29] disabled:cursor-not-allowed disabled:opacity-30">
									Back
									</button>
				<button type="button"
						onClick={onNext }
						className="rounded-lg bg-[#accfb6] px-6 py-3 text-sm font-semibold
						text-[#183625] transition hover:bg-[#c0dfc8]">
							{currentSteps === 3 ? "Finished" : "Next"}
				</button>
			</div>
		</div>
	);

}
