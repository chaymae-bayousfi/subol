
import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { ChevronDown, Check } from "lucide-react";

export interface DropdownOption {
	value: string;
	label: string;
	description?: string;
}

interface CustomDropdownProps {
	id: string;
	value: string | null | undefined;
	options: DropdownOption[];
	onChange: (value: string) => void;
	placeholder?: string;
	disabled?: boolean;
	ariaLabel?: string;
}

export default function CustomDropdown({
	id,
	value,
	options,
	onChange,
	placeholder = "Choose an option",
	disabled = false,
	ariaLabel,
}: CustomDropdownProps) {
	const [isOpen, setIsOpen] = useState(false);
	const [activeIndex, setActiveIndex] = useState(0);

	const dropdownRef = useRef<HTMLDivElement>(null);
	const triggerRef = useRef<HTMLButtonElement>(null);
	const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

	const generatedId = useId();
	const listboxId = `${id}-options-${generatedId}`;

	const selectedOption = options.find(
		(option) => option.value === value,
	);

	const closeDropdown = (returnFocus = false) => 
	{
		setIsOpen(false);

		if (returnFocus) {
			triggerRef.current?.focus();
		}
	};

	useEffect(() => {
		if (!isOpen) 
			return;

		const handleOutsideClick = (event: MouseEvent) => 
		{
			if (
				dropdownRef.current &&
				!dropdownRef.current.contains(event.target as Node)
			) {
				closeDropdown();
			}
		};

		const handleEscape = (event: globalThis.KeyboardEvent) => {
			if (event.key === "Escape") {
				closeDropdown(true);
			}
		};

		document.addEventListener("mousedown", handleOutsideClick);
		document.addEventListener("keydown", handleEscape);

		return () => {
			document.removeEventListener("mousedown", handleOutsideClick);
			document.removeEventListener("keydown", handleEscape);
		};
	}, [isOpen]);

	useEffect(() => {
		if (disabled) {
			setIsOpen(false);
		}
	}, [disabled]);

	const openDropdown = (initialIndex?: number) => {
		if (disabled || options.length === 0) return;

		const selectedIndex = options.findIndex(
			(option) => option.value === value,
		);

		const nextIndex =
			initialIndex ??
			(selectedIndex >= 0 ? selectedIndex : 0);

		setActiveIndex(nextIndex);
		setIsOpen(true);

		requestAnimationFrame(() => {
			optionRefs.current[nextIndex]?.focus();
		});
	};

	const selectOption = (option: DropdownOption) => {
		onChange(option.value);
		closeDropdown(true);
	};

	const moveActiveOption = (nextIndex: number) => {
		const safeIndex = Math.max(
			0,
			Math.min(nextIndex, options.length - 1),
		);

		setActiveIndex(safeIndex);
		optionRefs.current[safeIndex]?.focus();
	};

	const handleKeyDown = (
		event: KeyboardEvent<HTMLButtonElement>,
	) => {
		if (disabled) return;

		if (event.key === "Escape" && isOpen) {
			event.preventDefault();
			closeDropdown(true);
			return;
		}

		if (event.key === "ArrowDown") {
			event.preventDefault();

			if (!isOpen) {
				openDropdown();
			} else {
				moveActiveOption(activeIndex + 1);
			}
		}

		if (event.key === "ArrowUp") {
			event.preventDefault();

			if (!isOpen) {
				openDropdown();
			} else {
				moveActiveOption(activeIndex - 1);
			}
		}

		if (
			(event.key === "Enter" || event.key === " ") &&
			!isOpen
		) {
			event.preventDefault();
			openDropdown();
		}
	};

	const handleOptionKeyDown = (
		event: KeyboardEvent<HTMLButtonElement>,
		index: number,
	) => {
		if (event.key === "ArrowDown") {
			event.preventDefault();
			moveActiveOption(index + 1);
		}

		if (event.key === "ArrowUp") {
			event.preventDefault();
			moveActiveOption(index - 1);
		}

		if (event.key === "Home") {
			event.preventDefault();
			moveActiveOption(0);
		}

		if (event.key === "End") {
			event.preventDefault();
			moveActiveOption(options.length - 1);
		}

		if (event.key === "Escape") {
			event.preventDefault();
			closeDropdown(true);
		}

		if (event.key === "Tab") {
			closeDropdown();
		}
	};

	return (
		<div
			ref={dropdownRef}
			className="relative w-full min-w-0"
		>
			<button
				ref={triggerRef}
				id={id}
				type="button"
				disabled={disabled}
				aria-label={ariaLabel}
				aria-haspopup="listbox"
				aria-expanded={isOpen}
				aria-controls={listboxId}
				onClick={() => {
					if (isOpen) {
						closeDropdown();
					} else {
						openDropdown();
					}
				}}
				onKeyDown={handleKeyDown}
				className="
					flex w-full min-w-0 items-center justify-between gap-3
					rounded-xl border border-[#424843]/80 bg-[#191c1b]
					px-3 py-3 text-left text-sm text-[#e1e3e1]
					outline-none transition-all duration-200
					hover:border-[#69766b]
					focus-visible:border-[#accfb6]
					focus-visible:ring-2 focus-visible:ring-[#accfb6]/10
					disabled:cursor-not-allowed disabled:opacity-50
					sm:px-4 sm:py-3.5
				"
			>
				<span className="min-w-0 truncate">
					{selectedOption?.label ?? placeholder}
				</span>

				<ChevronDown
					size={18}
					aria-hidden="true"
					className={`shrink-0 text-[#accfb6] transition-transform ${
						isOpen ? "rotate-180" : ""
					}`}
				/>
			</button>

			{isOpen && (
				<div
					id={listboxId}
					role="listbox"
					aria-label={ariaLabel ?? placeholder}
					className="
						absolute left-0 right-0 top-full z-50 mt-2
						max-h-60 w-full overflow-y-auto overscroll-contain
						rounded-xl border border-[#424843]
						bg-[#191c1b] p-2 shadow-2xl
					"
				>
					{options.length > 0 ? (
						options.map((option, index) => {
							const isSelected = option.value === value;
							const isActive = index === activeIndex;

							return (
								<button
									key={option.value}
									ref={(element) => {
										optionRefs.current[index] = element;
									}}
									type="button"
									role="option"
									aria-selected={isSelected}
									tabIndex={-1}
									onClick={() => selectOption(option)}
									onFocus={() => setActiveIndex(index)}
									onKeyDown={(event) =>
										handleOptionKeyDown(event, index)
									}
									className={`
										flex w-full min-w-0 items-center
										justify-between gap-3 rounded-lg
										px-3 py-3 text-left transition
										${
											isSelected
												? "bg-[#204b32]/40 text-[#accfb6]"
												: isActive
													? "bg-[#282b29] text-[#e1e3e1]"
													: "text-[#e1e3e1] hover:bg-[#282b29]"
										}
										focus-visible:outline-none
										focus-visible:ring-2
										focus-visible:ring-[#accfb6]/50
									`}
								>
									<span className="min-w-0">
										<span className="block break-words text-sm font-medium">
											{option.label}
										</span>

										{option.description && (
											<span className="mt-1 block break-words text-xs text-[#8c928c]">
												{option.description}
											</span>
										)}
									</span>

									{isSelected && (
										<Check
											size={17}
											className="shrink-0 text-[#accfb6]"
											aria-hidden="true"
										/>
									)}
								</button>
							);
						})
					) : (
						<p className="px-3 py-5 text-center text-sm text-[#8c928c]">
							No options available.
						</p>
					)}
				</div>
			)}
		</div>
	);
}
