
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
		<div className="flex w-full flex-1 items-center justify-center px-6">
			<div className="w-full max-w-3xl rounded-2xl border border-[#323534] bg-[#191c1b] px-6 py-12 text-center shadow-xl sm:px-12 sm:py-14">

				<div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#282b29]">
					<Icon size={34} className="text-[#accfb6]" />
				</div>

				<h2 className="font-serif text-2xl text-[#e1e3e1]">
					{title}
				</h2>

				<p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-[#8c928c]">
					{description}
				</p>

				<Link
					to={backTo}
					className="mt-8 inline-flex items-center justify-center rounded-full bg-[#accfb6] px-7 py-3 text-sm font-medium text-[#111413] transition hover:bg-[#bdddc5]"
				>
					{backLabel}
				</Link>

			</div>
		</div>
	);
}
