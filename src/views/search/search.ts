import MiniSearch, { type Options } from "minisearch";
import type { PostCardInfo } from "components/post-card/post-card";
import type { UnicornInfo } from "types/index";

export type SearchAuthor = Pick<UnicornInfo, "id" | "name">;

export interface SearchDocument extends PostCardInfo {
	body: string;
}

export interface SearchIndexData {
	index: ReturnType<MiniSearch<SearchDocument>["toJSON"]>;
	posts: PostCardInfo[];
	authors: SearchAuthor[];
}

export interface SearchCatalog {
	index: MiniSearch<SearchDocument>;
	posts: PostCardInfo[];
	authors: Map<string, SearchAuthor>;
}

export type SearchSort = "relevance" | "newest" | "oldest";

export interface SearchQuery {
	search: string;
	tags: string[];
	sort: SearchSort;
	page: number;
}

export const PAGE_SIZE = 8;

// Indexing and deserialization must use the same fields and tokenizer options.
export const searchOptions: Options<SearchDocument> = {
	idField: "slug",
	fields: ["title", "tags", "description", "body"],
	searchOptions: {
		boost: { title: 5, tags: 3, description: 2 },
		prefix: true,
		fuzzy: (term) => (term.length > 4 ? 0.2 : false),
		combineWith: "AND",
	},
};

export function readSearchQuery(params: URLSearchParams): SearchQuery {
	const requestedPage = Number(params.get("page") ?? 1);
	const sort = params.get("sort");
	const tags = params.getAll("tag");
	// Preserve links using Playful Programming's original tag parameter.
	const legacyTags = params.get("filterTags")?.split(",").filter(Boolean) ?? [];
	return {
		search: params.get("q") ?? "",
		tags: [...new Set([...tags, ...legacyTags])],
		sort: sort === "newest" || sort === "oldest" ? sort : "relevance",
		page:
			Number.isSafeInteger(requestedPage) && requestedPage > 0
				? requestedPage
				: 1,
	};
}

export function searchQueryParams(query: SearchQuery): URLSearchParams {
	const params = new URLSearchParams();
	if (query.search) params.set("q", query.search);
	for (const tag of query.tags) params.append("tag", tag);
	if (query.sort !== "relevance") params.set("sort", query.sort);
	if (query.page > 1) params.set("page", String(query.page));
	return params;
}

export function searchPosts(
	catalog: SearchCatalog,
	query: SearchQuery,
): PostCardInfo[] {
	const term = query.search.trim();
	const scores = new Map<string, number>();
	if (term && term !== "*") {
		for (const result of catalog.index.search(term)) {
			scores.set(String(result.id), result.score);
		}
	}
	const posts = catalog.posts.filter((post) => {
		if (term && term !== "*" && !scores.has(post.slug)) return false;
		return query.tags.every((tag) => post.tags.includes(tag));
	});
	return posts.sort((a, b) => {
		if (query.sort === "relevance" && scores.size) {
			const difference = scores.get(b.slug)! - scores.get(a.slug)!;
			if (difference) return difference;
		}
		const dateDifference = Date.parse(b.published) - Date.parse(a.published);
		return query.sort === "oldest" ? -dateDifference : dateDifference;
	});
}
