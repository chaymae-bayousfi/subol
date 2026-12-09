import type { LucideIcon } from "lucide-react";
import { Compass } from "lucide-react";

interface SectionBadgeProps {
	label: string;
	icon?: LucideIcon;
}

function SectionBadge({ label, icon: Icon = Compass,}: SectionBadgeProps)
{

	return (
		<div className="mb-40 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium tracking-wider text-orange-300 border border-white/15">
			<Icon size={14} />
			{label}
		</div>
	);
}

export default SectionBadge;
