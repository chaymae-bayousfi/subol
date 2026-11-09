import StepIndicator from "./StepIndicator";


interface CreateTripFormProps{
	currentSteps : number;
	onNext : () => void;
	onBack : ()=> void;
}



export default function CreateTripForm(props : CreateTripFormProps)
{


	const renderStep = () =>{

		switch(props.currentSteps)
		{
			case 1 :
				return (
				<div>
					<h2 className="font-serif text-2xl text-[#e1e3e1]">
						Tell us about your trip
					</h2>
					<p className="mt-2 text-sm text-[#8c928c]">
						Start with the essential details of your expedition.
					</p>
				</div>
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
							add a beautiful cover image and review your trip.
						</p>
					</div>
				);
			default:
				return null;
		}
	};

	return (
		<div>
			<StepIndicator currentStep={props.currentSteps} />

			<div className="min-h-64 rounded-2xl border border-[#424843 bg-[#191c1b0] p-6 sm:p-8">
				{renderStep()}
			</div>

			<div className="mt-8 flex items-center justify-between">
				<button type="button"
						onClick={props.onBack}
						disabled={props.currentSteps == 1}
						className="rounded-lg border border-[#424843] px-5 py-3 text-sm font-medium
									text-[#e1e3e1] transition hover:bg-[#282b29] disabled:cursor-not-allowed disabled:opacity-30">
									Back
									</button>
				<button type="button"
						onClick={props.onNext }
						className="rounded-lg bg-[#accfb6] px-6 py-3 text-sm font-semibold
						text-[#183625] transition hover:bg-[#c0dfc8]">
							{props.currentSteps === 3 ? "Finished" : "Next"}
						</button>
			</div>
		</div>
	);

}
