
import { Lock } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";

interface PrivateAccessCardProps
{
	title: string;
	description: string;
	backTo: string;
	backLabel?: string;
	icon?: LucideIcon;
}

export default function PrivateAccessCard({title,description,backTo,backLabel = "Go back",icon: Icon = Lock}: PrivateAccessCardProps)
{
	return (
		<div className="flex w-full flex-1 items-center justify-center px-3 py-6 sm:px-6 sm:py-8">
			<div className="w-full max-w-3xl rounded-2xl border border-[#323534] bg-[#191c1b] px-4 py-8 text-center shadow-xl sm:px-10 sm:py-12 lg:px-12 lg:py-14">

				<div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#282b29] sm:mb-6 sm:h-20 sm:w-20">
					<Icon size={30} className="text-[#accfb6] sm:h-[34px] sm:w-[34px]" />
				</div>
				<h2 className="font-serif text-xl leading-tight text-[#e1e3e1] sm:text-2xl">
					{title}
				</h2>
				<p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#8c928c] sm:mt-4 sm:text-base sm:leading-relaxed">
					{description}
				</p>

				<Link
					to={backTo}
					 className="mt-7 inline-flex min-h-11 max-w-full items-center justify-center rounded-full bg-[#accfb6] px-6 py-3 text-center text-sm font-medium text-[#111413] transition hover:bg-[#bdddc5] sm:mt-8 sm:px-7"
				>
					{backLabel}
				</Link>

			</div>
		</div>
	);
}
