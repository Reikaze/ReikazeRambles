import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import {
	QueryClient,
	QueryClientProvider,
	useQuery,
} from "@tanstack/react-query";
import MiniSearch from "minisearch";
import { LargeButton } from "components/button/button";
import { Chip } from "components/chip/chip";
import { Pagination } from "components/pagination/pagination";
import { PostCardGrid } from "components/post-card/post-card-grid";
import { withBasePath } from "utils/base-path";
import closeIcon from "src/icons/close.svg?raw";
import infoIcon from "src/icons/info.svg?raw";
import { SearchSidebar, SearchFilterDialog } from "./components/search-filters";
import { SearchTopbar } from "./components/search-topbar";
import { SearchHero } from "./components/search-hero";
import {
	PAGE_SIZE,
	readSearchQuery,
	searchOptions,
	searchPosts,
	searchQueryParams,
	type SearchCatalog,
	type SearchDocument,
	type SearchIndexData,
	type SearchQuery,
} from "./search";
import style from "./search-page.module.scss";
import countStyle from "./components/result-count/search-result-count.module.scss";

async function loadSearchCatalog(signal: AbortSignal): Promise<SearchCatalog> {
	const response = await fetch(withBasePath("/search-index.json"), { signal });
	if (!response.ok)
		throw new Error(`Unable to load search (${response.status})`);
	const data: SearchIndexData = await response.json();
	const serializedIndex = JSON.stringify(data.index);
	const index = await MiniSearch.loadJSONAsync<SearchDocument>(
		serializedIndex,
		searchOptions,
	);
	const authors = new Map(data.authors.map((author) => [author.id, author]));
	return { index, posts: data.posts, authors };
}

function SearchPageContent() {
	const [query, setQuery] = useState<SearchQuery>(() =>
		readSearchQuery(new URLSearchParams()),
	);
	const [dialogOpen, setDialogOpen] = useState(false);
	const [headerHeight, setHeaderHeight] = useState(0);
	const resultsHeading = useRef<HTMLHeadingElement>(null);
	const {
		data: catalog,
		isLoading,
		isError,
		refetch,
	} = useQuery({
		queryKey: ["search-index"],
		queryFn: ({ signal }) => loadSearchCatalog(signal),
		staleTime: Infinity,
		retry: false,
	});

	useEffect(() => {
		const restoreQuery = () => {
			const params = new URLSearchParams(window.location.search);
			setQuery(readSearchQuery(params));
		};
		restoreQuery();
		window.addEventListener("popstate", restoreQuery);
		return () => window.removeEventListener("popstate", restoreQuery);
	}, []);

	useEffect(() => {
		const header = document.getElementById("header-bar");
		if (!header) return;
		const observer = new ResizeObserver(() =>
			setHeaderHeight(header.getBoundingClientRect().height),
		);
		observer.observe(header);
		return () => observer.disconnect();
	}, []);

	function queryHref(next: SearchQuery) {
		const params = searchQueryParams(next);
		const suffix = params.size ? `?${params}` : "";
		return `${withBasePath("/search")}${suffix}`;
	}

	function updateQuery(updates: Partial<SearchQuery>, replace = false) {
		const next = { ...query, page: 1, ...updates };
		const href = queryHref(next);
		if (replace) window.history.replaceState(null, "", href);
		else window.history.pushState(null, "", href);
		setQuery(next);
	}

	const active = Boolean(query.search.trim() || query.tags.length);
	const results = useMemo(
		() => (catalog ? searchPosts(catalog, query) : []),
		[catalog, query],
	);
	const tags = useMemo(() => {
		const counts = new Map<string, number>();
		const matches = catalog ? searchPosts(catalog, { ...query, tags: [] }) : [];
		for (const post of matches) {
			for (const tag of new Set(post.tags))
				counts.set(tag, (counts.get(tag) ?? 0) + 1);
		}
		for (const tag of query.tags) if (!counts.has(tag)) counts.set(tag, 0);
		return [...counts].sort(([a], [b]) => a.localeCompare(b));
	}, [catalog, query]);
	const lastPage = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
	const currentPage = Math.min(query.page, lastPage);
	const visiblePosts = results.slice(
		(currentPage - 1) * PAGE_SIZE,
		currentPage * PAGE_SIZE,
	);

	return (
		<div
			class={style.fullPageContainer}
			data-hide-sidebar={!active}
			style={{ "--topbar-header-height": `${headerHeight}px` }}
		>
			<SearchSidebar
				active={active}
				sort={query.sort}
				onSort={(sort) => updateQuery({ sort })}
				tags={tags}
				selected={query.tags}
				onChange={(tags) => updateQuery({ tags })}
			/>
			{dialogOpen && (
				<SearchFilterDialog
					tags={tags}
					selected={query.tags}
					onApply={(tags) => updateQuery({ tags })}
					onClose={() => setDialogOpen(false)}
				/>
			)}
			<div class={style.mainContents}>
				<SearchTopbar
					search={query.search}
					onSearch={(search) => updateQuery({ search }, true)}
					onSubmit={() => resultsHeading.current?.focus()}
					sort={query.sort}
					onSort={(sort) => updateQuery({ sort })}
					onFilter={() => setDialogOpen(true)}
					selectedCount={query.tags.length}
				/>
				<section
					class={style.mainContentsInner}
					aria-labelledby="search-results-heading"
					aria-busy={isLoading}
				>
					<div
						role="status"
						aria-live="polite"
						aria-atomic="true"
						class={
							active || isLoading || isError
								? countStyle.container
								: "visually-hidden"
						}
					>
						<span
							class={countStyle.icon}
							aria-hidden="true"
							dangerouslySetInnerHTML={{ __html: infoIcon }}
						/>
						<h2
							id="search-results-heading"
							tabIndex={-1}
							ref={resultsHeading}
							class={`text-style-body-large-bold ${countStyle.text}`}
						>
							{isLoading
								? "Loading articles…"
								: isError
									? "Search unavailable"
									: active
										? `Found ${results.length.toLocaleString("en")} ${results.length === 1 ? "article" : "articles"}`
										: "Search articles"}
						</h2>
					</div>
					{query.tags.length > 0 && (
						<ul
							role="list"
							aria-label="Selected tags"
							class={style.selectedTags}
						>
							{query.tags.map((tag) => (
								<li key={tag}>
									<Chip
										tag="button"
										aria-label={`Remove tag ${tag}`}
										onClick={() =>
											updateQuery({
												tags: query.tags.filter((selected) => selected !== tag),
											})
										}
									>
										{tag}
										<span
											aria-hidden="true"
											dangerouslySetInnerHTML={{ __html: closeIcon }}
										/>
									</Chip>
								</li>
							))}
						</ul>
					)}
					{isError && (
						<SearchHero
							title="Search unavailable"
							description="We couldn’t load the articles. Please try again."
						>
							<LargeButton tag="button" type="button" onClick={() => refetch()}>
								Try again
							</LargeButton>
						</SearchHero>
					)}
					{catalog && !active && (
						<SearchHero
							title="What are you looking for?"
							description="Search reviews, articles, and rambles by keyword or topic."
						>
							<LargeButton
								tag="button"
								type="button"
								onClick={() => updateQuery({ search: "*" })}
							>
								Browse all articles
							</LargeButton>
						</SearchHero>
					)}
					{catalog && active && !results.length && (
						<SearchHero
							title="No articles found"
							description="Try a different keyword or remove a tag."
						>
							<LargeButton
								tag="button"
								type="button"
								onClick={() => updateQuery({ search: "*", tags: [] })}
							>
								Browse all articles
							</LargeButton>
						</SearchHero>
					)}
					{catalog && active && visiblePosts.length > 0 && (
						<>
							<PostCardGrid
								postsToDisplay={visiblePosts}
								postAuthors={catalog.authors}
								postHeadingTag="h3"
								aria-label="Search results"
							/>
							{lastPage > 1 && (
								<div class={style.pagination}>
									<Pagination
										page={{ currentPage, lastPage }}
										getPageHref={(page) => queryHref({ ...query, page })}
										softNavigate={(_href, page) => {
											updateQuery({ page });
											resultsHeading.current?.focus();
										}}
									/>
								</div>
							)}
						</>
					)}
				</section>
			</div>
		</div>
	);
}

export default function SearchPage() {
	const [client] = useState(() => new QueryClient());
	return (
		<QueryClientProvider client={client}>
			<SearchPageContent />
		</QueryClientProvider>
	);
}
