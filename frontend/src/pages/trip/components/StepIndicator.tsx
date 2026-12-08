
interface StepIndicatorProps{
	currentStep : number;
}


const steps = [
	{number : 1, title : "Trip Information"},
	{number : 2, title : "Itinerary"},
	{number : 3, title : "Cover & review"},
]


export default function		StepIndicator(props : StepIndicatorProps)
{
	return (
		<div className="mb-10">
			<div className="flex items-center justify-between">
				{steps.map((step, index) => {
					const isCompleted = props.currentStep > step.number;

					const isActive = props.currentStep === step.number;

					return (
						<div
							key={step.number}
							className="flex flex-1 items-center last:flex-none"
						>
							<div className="flex flex-col items-center gap-2">
								<div className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border text-sm font-semibold transition-colors ${
					isCompleted
					? "border-[#accfb6] bg-[#accfb6] text-[#183625]"
				: isActive
				? "border-[#accfb6] bg-[#1f3d2d] text-[#accfb6]"
				: "border-[#424843] bg-[#191c1b] text-[#8c928c]"}`
							}
			>
				{isCompleted ? "✓" : step.number}
			</div>
			<span
			className={`whitespace-nowrap text-xs sm:text-sm ${
			isActive
			? "font-semibold text-[#accfb6]"
			: "text-[#8c928c]"
		}`}
		>
			{step.title}
		</span>
		</div>

		{index < steps.length - 1 && (
			<div className={`mx-2 mb-6 h-px flex-1 ${
			isCompleted
			? "bg-[#accfb6]"
			: "bg-[#424843]"
			}`}
			/>
		)}
		</div>
	);
	})}
	</div>
	</div>
	);
}
