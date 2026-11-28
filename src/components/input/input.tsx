import style from "./input.module.scss";
import { Fragment, JSX } from "preact";
import { useRef } from "preact/hooks";
import { IconOnlyButton } from "components/button/button";
import searchIcon from "src/icons/search.svg?raw";
import closeIcon from "src/icons/close.svg?raw";
import { useRandomId } from "utils/preact/useId";

type InputProps = JSX.IntrinsicElements["input"] & {
	label?: string;
	containerClass?: string;
};

export function Input({
	class: className = "",
	containerClass = "",
	...props
}: InputProps) {
	const _id = useRandomId();

	const id = props.id ?? _id;

	const Container = props.label ? "div" : Fragment;

	return (
		<Container class={`${style.labelContainer} ${containerClass}`}>
			{props.label && (
				<label
					class={`text-style-body-small-bold ${style.label}`}
					for={id}
					id={`${id}-label`}
				>
					{props.label}
				</label>
			)}
			<input
				{...props}
				id={id}
				class={`text-style-body-medium ${style.input} ${className}`}
			/>
		</Container>
	);
}

type SearchInputProps = JSX.IntrinsicElements["input"] & {
	variant?: "default" | "dense";
	onClear: () => void;
};

// Uses the search field styles retained from Playful Programming.
export function SearchInput({
	class: className = "",
	variant = "default",
	onClear,
	...props
}: SearchInputProps) {
	const input = useRef<HTMLInputElement>(null);
	return (
		<div
			class={`${style.input} ${style.searchContainer} ${style[variant]} ${className}`}
		>
			<span
				aria-hidden="true"
				class={style.searchIconContainer}
				dangerouslySetInnerHTML={{ __html: searchIcon }}
			/>
			<input
				{...props}
				type="search"
				ref={input}
				class={`text-style-body-medium ${style.searchInput}`}
			/>
			{props.value && (
				<div class={style.clearButtonContainer}>
					<IconOnlyButton
						tag="button"
						type="button"
						variant="secondary"
						class={style.clearButton}
						aria-label="Clear search"
						onClick={() => {
							onClear();
							input.current?.focus();
						}}
					>
						<span
							class={style.closeButtonContainer}
							dangerouslySetInnerHTML={{ __html: closeIcon }}
						/>
					</IconOnlyButton>
				</div>
			)}
		</div>
	);
}
