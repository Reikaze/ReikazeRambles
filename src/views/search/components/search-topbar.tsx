import { IconOnlyButton, LargeButton, Button } from "components/button/button";
import { SearchInput } from "components/input/input";
import filterIcon from "src/icons/filter.svg?raw";
import forwardIcon from "src/icons/arrow_right.svg?raw";
import { SortControl } from "./search-filters";
import type { SearchSort } from "../search";
import style from "./topbar/search-topbar.module.scss";

interface SearchTopbarProps {
	search: string;
	onSearch: (search: string) => void;
	onSubmit: () => void;
	sort: SearchSort;
	onSort: (sort: SearchSort) => void;
	onFilter: () => void;
	selectedCount: number;
}

export function SearchTopbar({
	search,
	onSearch,
	onSubmit,
	sort,
	onSort,
	onFilter,
	selectedCount,
}: SearchTopbarProps) {
	return (
		<>
			<section class={style.topBar} aria-label="Search articles">
				<form
					role="search"
					aria-label="Search articles"
					class={style.searchbarRow}
					onSubmit={(event) => {
						event.preventDefault();
						onSubmit();
					}}
				>
					<SearchInput
						id="search-bar"
						aria-label="Search articles"
						aria-describedby="search-hint"
						placeholder="Search articles"
						class={style.searchbar}
						value={search}
						onInput={(event) => onSearch(event.currentTarget.value)}
						onClear={() => onSearch("")}
					/>
					<LargeButton
						tag="button"
						type="submit"
						class={style.searchTextButton}
					>
						Search
					</LargeButton>
					<IconOnlyButton
						tag="button"
						type="submit"
						class={style.searchIconButton}
						aria-label="Search"
					>
						<span dangerouslySetInnerHTML={{ __html: forwardIcon }} />
					</IconOnlyButton>
				</form>
				<div class={style.bigScreenContainer} />
			</section>
			<p id="search-hint" class="visually-hidden">
				Results update as you type. Use an asterisk to browse all articles.
			</p>
			<div class={style.smallScreenContainer}>
				<div class={`${style.divider} ${style.topDivider}`} />
				<Button
					tag="button"
					type="button"
					class={style.filterTextButton}
					onClick={onFilter}
					aria-haspopup="dialog"
					leftIcon={<span dangerouslySetInnerHTML={{ __html: filterIcon }} />}
				>
					Filters{selectedCount ? ` (${selectedCount})` : ""}
				</Button>
				<SortControl
					id="mobile-sort"
					sort={sort}
					onChange={onSort}
					class={style.sortOrderGroup}
				/>
				<IconOnlyButton
					tag="button"
					type="button"
					class={style.filterIconButton}
					onClick={onFilter}
					aria-haspopup="dialog"
					aria-label={`Filters${selectedCount ? ` (${selectedCount} selected)` : ""}`}
				>
					<span
						class={style.filterIconContainer}
						dangerouslySetInnerHTML={{ __html: filterIcon }}
					/>
				</IconOnlyButton>
			</div>
		</>
	);
}
