import { readFile } from "node:fs/promises";
import matter from "gray-matter";
import MiniSearch from "minisearch";
import { getExcerpt } from "utils/markdown/get-excerpt";
import type { PostInfo } from "types/index";
import {
	searchOptions,
	type SearchAuthor,
	type SearchDocument,
	type SearchIndexData,
} from "./search";

export async function buildSearchIndex(
	posts: PostInfo[],
	authors: SearchAuthor[],
): Promise<SearchIndexData> {
	const documents: SearchDocument[] = [];
	for (const post of posts) {
		if (post.noindex) continue;
		const source = await readFile(post.file, "utf8");
		const markdown = matter(source).content;
		const body = getExcerpt(markdown, Infinity);
		documents.push({
			slug: post.slug,
			title: post.title,
			authors: post.authors,
			tags: post.tags,
			description: post.description,
			published: post.published,
			publishedMeta: post.publishedMeta,
			wordCount: post.wordCount,
			body,
		});
	}
	const index = new MiniSearch<SearchDocument>(searchOptions);
	index.addAll(documents);
	// Keep only card metadata alongside the inverted index; don't ship raw bodies or filesystem paths.
	const cards = documents.map(({ body: _body, ...post }) => post);
	return { index: index.toJSON(), posts: cards, authors };
}
