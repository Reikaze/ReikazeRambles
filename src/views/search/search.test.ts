import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import MiniSearch from "minisearch";
import type { PostInfo } from "types/index";
import { buildSearchIndex } from "./build-search-index";
import {
	readSearchQuery,
	searchOptions,
	searchPosts,
	searchQueryParams,
	type SearchCatalog,
	type SearchDocument,
} from "./search";

let directory: string;
let catalog: SearchCatalog;

beforeAll(async () => {
	directory = await mkdtemp(join(tmpdir(), "reikaze-search-"));
	const reviewFile = join(directory, "review.md");
	const discussionFile = join(directory, "discussion.md");
	await writeFile(
		reviewFile,
		"---\ntitle: Review\n---\nAn unforgettable **soundtrack** and a [moving story](https://example.com).\n",
	);
	await writeFile(
		discussionFile,
		"A discussion of animation and storytelling.",
	);
	const review: PostInfo = {
		kind: "post",
		slug: "steins-gate",
		title: "Steins;Gate Review",
		authors: ["reikaze"],
		tags: ["Review", "Visual Novels"],
		description: "Time travel and friendship.",
		excerpt: "Time travel.",
		published: "2024-01-01",
		publishedMeta: "January 1, 2024",
		wordCount: 100,
		file: reviewFile,
		path: "reikaze/posts/steins-gate",
		socialImg: "",
	};
	const discussion: PostInfo = {
		...review,
		slug: "animation",
		title: "Animation Discussion",
		tags: ["Discussion"],
		description: "Looking back at a Steins;Gate adaptation.",
		published: "2025-01-01",
		file: discussionFile,
	};
	const hidden: PostInfo = {
		...review,
		slug: "private",
		title: "Unpublishedsecret",
		noindex: true,
	};
	const data = await buildSearchIndex(
		[review, discussion, hidden],
		[{ id: "reikaze", name: "Reikaze" }],
	);
	const serialized = JSON.stringify(data.index);
	const index = await MiniSearch.loadJSONAsync<SearchDocument>(
		serialized,
		searchOptions,
	);
	catalog = { index, posts: data.posts, authors: new Map() };
});

afterAll(async () => {
	await rm(directory, { recursive: true, force: true });
});

function find(params = "") {
	const query = readSearchQuery(new URLSearchParams(params));
	return searchPosts(catalog, query).map((post) => post.slug);
}

it("searches body text from the serialized build-time index", () => {
	expect(find("q=soundtrack")).toEqual(["steins-gate"]);
});

it("ranks title matches above mentions in a description", () => {
	expect(find("q=Steins")).toEqual(["steins-gate", "animation"]);
});

it("matches partial words and tolerates a typo", () => {
	expect(find("q=soundtr")).toEqual(["steins-gate"]);
	expect(find("q=soundtrak")).toEqual(["steins-gate"]);
});

it("requires all search words and selected tags", () => {
	expect(find("q=story+soundtrack&tag=Review&tag=Visual+Novels")).toEqual([
		"steins-gate",
	]);
	expect(find("q=soundtrack&tag=Discussion")).toEqual([]);
	expect(find("tag=Review&tag=Discussion")).toEqual([]);
});

it("browses all articles with an empty or wildcard query and sorts by date", () => {
	expect(find()).toEqual(["animation", "steins-gate"]);
	expect(find("q=*")).toEqual(["animation", "steins-gate"]);
	expect(find("sort=oldest")).toEqual(["steins-gate", "animation"]);
	expect(find("q=Steins&sort=newest")).toEqual(["animation", "steins-gate"]);
});

it("does not publish or index articles marked noindex", () => {
	expect(find("q=Unpublishedsecret")).toEqual([]);
	expect(catalog.posts.map((post) => post.slug)).not.toContain("private");
	expect(catalog.posts[0]).not.toHaveProperty("file");
	expect(catalog.posts[0]).not.toHaveProperty("body");
});

it("round-trips shareable queries with punctuation in tags", () => {
	const query = {
		search: "time travel",
		tags: ["Sci-Fi, Fantasy", "Visual Novels"],
		sort: "oldest",
		page: 2,
	} as const;
	const expected = { ...query, tags: [...query.tags] };
	const params = searchQueryParams(expected);
	expect(readSearchQuery(params)).toEqual(expected);
});

it("accepts original tag links and normalizes invalid pages and sorting", () => {
	const query = readSearchQuery(
		new URLSearchParams("filterTags=Review,Visual+Novels&sort=invalid&page=-1"),
	);
	expect(query).toEqual({
		search: "",
		tags: ["Review", "Visual Novels"],
		sort: "relevance",
		page: 1,
	});
	expect(readSearchQuery(new URLSearchParams("page=Infinity")).page).toBe(1);
	expect(readSearchQuery(new URLSearchParams("page=2.5")).page).toBe(1);
});
