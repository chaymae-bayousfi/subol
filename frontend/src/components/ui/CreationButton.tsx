import { Link } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import { Plus } from "lucide-react";

interface PrimaryActionLinkProps {
    to: string;
    label: string;
    icon?: LucideIcon;
	classStyle? : 0 | 1 | 2;
	iconColor ?: 0 | 1;
}

function CreateButton({to,label, icon: Icon = Plus , classStyle=0, iconColor=1}: PrimaryActionLinkProps) {

	const style = ["inline-flex items-center justify-center gap-2 \
                        rounded-xl border border-white/10 bg-white/5\
                        px-4 py-3 text-xs font-semibold uppercase\
                        tracking-wide text-white/80\
                        transition-all duration-300 ease-out\
                        hover:-translate-y-0.5\
                        hover:border-[#D9A477]/30\
                        hover:bg-white/10\
                        hover:text-white"
					, "inline-flex items-center justify-center gap-2 ]\
                        rounded-xl bg-[#D9A477]\
                        px-4 py-3 text-xs font-semibold uppercase\
                        tracking-wide text-[#171C1A]\
                        transition-all duration-300 ease-out\
                        hover:-translate-y-0.5\
                        hover:bg-[#EAC39E]\
                        hover:shadow-[0_8px_20px_rgba(217,164,119,0.15)"
                    , "inline-flex items-center justify-center gap-2\
                        rounded-xl border border-white/10 bg-white/5\
                        px-4 py-3 text-xs font-semibold uppercase\
                        tracking-wide text-white/80\
                        transition-all duration-300 ease-out\
                        hover:-translate-y-0.5\
                        hover:border-[#D9A477]/30\
                        hover:bg-white/10\
                        hover:text-white" ];

	const colors = ["text-[#A5CFB2]" ,"text-[#D9A477]"];

		return (


			<Link
				to={to}
				className={style[classStyle]}
			>
				<Icon size={16} className={colors[iconColor]}/>
				{label}
			</Link>
		);
}

export default CreateButton;
