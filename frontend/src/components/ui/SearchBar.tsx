
import { Search } from "lucide-react";



interface SearchProps {
	placeHolder : string;
	searchedValue : string;

	setSearch : (value : string) => void;

};

function	SearchBar({placeHolder, searchedValue, setSearch} : SearchProps)
{

	return (
		<div>

			<Search
						size={17}
						className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
			/>
				<input
					type="search"
					value={searchedValue}
					onChange={(e) => setSearch(e.target.value)}
					placeholder={placeHolder}
					className="w-full rounded-full border border-white/10 bg-[#191c1b] py-3 pl-11 pr-4 text-sm text-[#e1e3e1] outline-none transition placeholder:text-[#777d77] focus:border-[#accfb6]/60"
				/>
		</div>

	);
}

export default SearchBar;
