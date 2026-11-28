import { useEffect, useRef, useState } from "preact/hooks";
import { Button, IconOnlyButton, LargeButton } from "components/button/button";
import { SearchInput } from "components/input/input";
import closeIcon from "src/icons/close.svg?raw";
import tagIcon from "src/icons/label.svg?raw";
import sectionStyle from "./filter-section/filter-section.module.scss";
import itemStyle from "./filter-section/filter-section-item.module.scss";
import sidebarStyle from "./filter-sidebar/filter-sidebar.module.scss";
import controlStyle from "./filter-sidebar/filter-sidebar-controls.module.scss";
import dialogStyle from "./filter-dialog/filter-dialog.module.scss";
import type { SearchSort } from "../search";

export type SearchTagCount = [tag: string, count: number];

interface SortControlProps {
	id: string;
	sort: SearchSort;
	onChange: (sort: SearchSort) => void;
	class?: string;
}

export function SortControl({
	id,
	sort,
	onChange,
	class: className = "",
}: SortControlProps) {
	return (
		<div class={`${controlStyle.container} ${className}`}>
			<label for={id} class="text-style-body-small-bold">
				Sort by
			</label>
			<select
				id={id}
				value={sort}
				class="text-style-body-small-bold"
				onChange={(event) => onChange(event.currentTarget.value as SearchSort)}
			>
				<option value="relevance">Relevance</option>
				<option value="newest">Newest first</option>
				<option value="oldest">Oldest first</option>
			</select>
		</div>
	);
}

interface TagFilterProps {
	id: string;
	tags: SearchTagCount[];
	selected: string[];
	onChange: (tags: string[]) => void;
}

function TagFilter({ id, tags, selected, onChange }: TagFilterProps) {
	const [tagQuery, setTagQuery] = useState("");
	const [expanded, setExpanded] = useState(true);
	const normalizedQuery = tagQuery.trim().toLowerCase();
	const visibleTags = tags.filter(([tag]) =>
		tag.toLowerCase().includes(normalizedQuery),
	);
	return (
		<section
			class={`${sectionStyle.section} ${expanded ? sectionStyle.sectionExpanded : ""}`}
			aria-label="Tags"
		>
			<div class={sectionStyle.sectionHeader}>
				<h3 class={sectionStyle.passThru}>
					<button
						type="button"
						class={sectionStyle.sectionTitle}
						aria-expanded={expanded}
						aria-controls={`${id}-content`}
						onClick={() => setExpanded(!expanded)}
					>
						<span
							class={`${sectionStyle.collapseIcon} ${expanded ? "" : sectionStyle.collapsed}`}
							aria-hidden="true"
						/>
						<span
							class={`text-style-body-small-bold ${sectionStyle.sectionTitleText}`}
						>
							Tags
						</span>
						{selected.length > 0 && (
							<span
								class={`text-style-body-small ${sectionStyle.sectionNumberText}`}
							>
								({selected.length} selected)
							</span>
						)}
					</button>
				</h3>
				{selected.length > 0 && (
					<div class={sectionStyle.clearContainer}>
						<Button
							tag="button"
							type="button"
							class={sectionStyle.clearChip}
							onClick={() => onChange([])}
						>
							Clear
						</Button>
					</div>
				)}
			</div>
			<div
				id={`${id}-content`}
				class={sectionStyle.sectionBody}
				hidden={!expanded}
			>
				<SearchInput
					id={`${id}-search`}
					aria-label="Find a tag"
					placeholder="Search tags"
					variant="dense"
					value={tagQuery}
					class={sidebarStyle.sidebarSearch}
					onInput={(event) => setTagQuery(event.currentTarget.value)}
					onClear={() => setTagQuery("")}
				/>
				<div class={sectionStyle.sectionContent}>
					<ul class={sectionStyle.sectionContentList}>
						{visibleTags.map(([tag, count]) => {
							const checked = selected.includes(tag);
							return (
								<li key={tag}>
									<label
										class={`${itemStyle.containerLabel} ${checked ? itemStyle.selected : ""}`}
									>
										<span
											aria-hidden="true"
											class={itemStyle.iconContainer}
											dangerouslySetInnerHTML={{ __html: tagIcon }}
										/>
										<span
											class={`text-style-body-small-bold ${itemStyle.label}`}
										>
											{tag}
										</span>
										<span
											class={`text-style-body-small-bold ${itemStyle.count}`}
											aria-hidden="true"
										>
											{count}
										</span>
										<input
											type="checkbox"
											aria-label={tag}
											checked={checked}
											onChange={() =>
												onChange(
													checked
														? selected.filter((value) => value !== tag)
														: [...selected, tag],
												)
											}
										/>
									</label>
								</li>
							);
						})}
					</ul>
					{!visibleTags.length && (
						<p class={`text-style-body-small ${sidebarStyle.noTags}`}>
							No matching tags.
						</p>
					)}
				</div>
			</div>
		</section>
	);
}

interface SearchSidebarProps extends Omit<TagFilterProps, "id"> {
	active: boolean;
	sort: SearchSort;
	onSort: (sort: SearchSort) => void;
}

export function SearchSidebar({
	active,
	sort,
	onSort,
	...tags
}: SearchSidebarProps) {
	return (
		<aside
			class={sidebarStyle.sidebarContainer}
			inert={!active}
			aria-label="Search filters"
		>
			<h2 class="visually-hidden">Filters</h2>
			<LargeButton
				tag="button"
				type="button"
				class={sidebarStyle.jumpToContents}
				onClick={() => document.getElementById("search-bar")?.focus()}
			>
				Jump to search bar
			</LargeButton>
			<SortControl id="sidebar-sort" sort={sort} onChange={onSort} />
			<TagFilter id="sidebar-tags" {...tags} />
		</aside>
	);
}

interface SearchFilterDialogProps extends Omit<
	TagFilterProps,
	"id" | "onChange"
> {
	onApply: (tags: string[]) => void;
	onClose: () => void;
}

export function SearchFilterDialog({
	tags,
	selected,
	onApply,
	onClose,
}: SearchFilterDialogProps) {
	const dialog = useRef<HTMLDialogElement>(null);
	const [draftTags, setDraftTags] = useState(selected);
	useEffect(() => {
		const element = dialog.current!;
		element.showModal();
		return () => element.close();
	}, []);
	return (
		<dialog
			ref={dialog}
			class={dialogStyle.dialog}
			aria-labelledby="filter-dialog-title"
			onClose={onClose}
		>
			<form
				class={dialogStyle.dialogForm}
				onSubmit={(event) => {
					event.preventDefault();
					onApply(draftTags);
					dialog.current?.close();
				}}
			>
				<div class={dialogStyle.mobileDialogContainer}>
					<div class={dialogStyle.dialogTitleContainer}>
						<h2
							id="filter-dialog-title"
							class={`text-style-headline-4 ${dialogStyle.dialogTitle}`}
						>
							Filter articles
						</h2>
						<IconOnlyButton
							tag="button"
							type="button"
							aria-label="Close filters"
							onClick={() => dialog.current?.close()}
						>
							<span
								class={dialogStyle.closeIcon}
								dangerouslySetInnerHTML={{ __html: closeIcon }}
							/>
						</IconOnlyButton>
					</div>
					<TagFilter
						id="dialog-tags"
						tags={tags}
						selected={draftTags}
						onChange={setDraftTags}
					/>
					<div class={dialogStyle.mobileButtonsContainer}>
						<LargeButton
							tag="button"
							type="button"
							class={dialogStyle.mobileButton}
							onClick={() => dialog.current?.close()}
						>
							Cancel
						</LargeButton>
						<LargeButton
							tag="button"
							type="submit"
							class={dialogStyle.mobileButton}
							variant="primary-emphasized"
						>
							Apply filters
						</LargeButton>
					</div>
				</div>
			</form>
		</dialog>
	);
}
