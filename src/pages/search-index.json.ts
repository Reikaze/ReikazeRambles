import type { APIRoute } from "astro";
import { getPeople, getPosts } from "utils/api";
import { buildSearchIndex } from "src/views/search/build-search-index";

export const GET: APIRoute = async () => {
	const authors = getPeople().map(({ id, name }) => ({ id, name }));
	const data = await buildSearchIndex(getPosts(), authors);
	return new Response(JSON.stringify(data), {
		headers: { "Content-Type": "application/json; charset=utf-8" },
	});
};
