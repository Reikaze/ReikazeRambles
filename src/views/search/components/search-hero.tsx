import type { ComponentChildren } from "preact";
import searchIcon from "src/icons/search.svg?raw";
import style from "./hero/search-hero.module.scss";

interface SearchHeroProps {
	title: string;
	description: string;
	children?: ComponentChildren;
}

export function SearchHero({ title, description, children }: SearchHeroProps) {
	return (
		<div class={style.container}>
			<div
				class={style.image}
				aria-hidden="true"
				dangerouslySetInnerHTML={{ __html: searchIcon }}
			/>
			<h2 class={`text-style-headline-1 ${style.title}`}>{title}</h2>
			<p class={`text-style-body-medium ${style.description}`}>{description}</p>
			{children && <div class={style.buttons}>{children}</div>}
		</div>
	);
}
