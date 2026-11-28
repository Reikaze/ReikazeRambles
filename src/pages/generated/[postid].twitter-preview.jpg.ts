import type { APIRoute, GetStaticPaths, InferGetStaticPropsType } from "astro";
import { getPosts } from "utils/api";
import { renderPostPreviewToJpeg } from "utils/social-previews";

export const getStaticPaths = (() => {
	return getPosts().map((post) => ({
		params: { postid: post.slug },
		props: { post },
	}));
}) satisfies GetStaticPaths;

type Props = InferGetStaticPropsType<typeof getStaticPaths>;

export const GET: APIRoute<Props> = async ({ props }) => {
	const image = await renderPostPreviewToJpeg(props.post);
	return new Response(new Uint8Array(image), {
		headers: { "Content-Type": "image/jpeg" },
	});
};
