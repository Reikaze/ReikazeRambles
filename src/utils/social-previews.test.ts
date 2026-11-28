// @vitest-environment node
import sharp from "sharp";
import { getAllPosts, getPosts } from "./api";
import {
	GET,
	getStaticPaths,
} from "src/pages/generated/[postid].twitter-preview.jpg";

type ImageRouteContext = Parameters<typeof GET>[0];

it("generates a static image route for every listed post at its existing share URL", () => {
	const paths = getStaticPaths();
	const imageUrls = paths.map(
		({ params }) => `/generated/${params.postid}.twitter-preview.jpg`,
	);
	const expectedUrls = getPosts().map((post) => post.socialImg);
	expect(imageUrls).toEqual(expectedUrls);
	for (const post of getAllPosts().filter((post) => post.noindex)) {
		expect(imageUrls).not.toContain(post.socialImg);
	}
});

it("serves a shareable JPEG through the Astro route without a browser", async () => {
	const { props } = getStaticPaths()[0];
	const context = { props } as ImageRouteContext;
	const response = await GET(context);
	expect(response.status).toBe(200);
	expect(response.headers.get("Content-Type")).toBe("image/jpeg");
	const bytes = await response.arrayBuffer();
	const image = sharp(bytes);
	const metadata = await image.metadata();
	expect(metadata).toMatchObject({ format: "jpeg", width: 1280, height: 640 });
});

it("renders long titles and symbols used by the blog into a valid image", async () => {
	const post = getPosts()[0];
	const title =
		"RockmanDash Rambles: Some Thoughts on the Character Leilia from Maquia: When the Promised Flower Blooms (Spoilers) ♮ ≠ ☆";
	const props = { post: { ...post, title } };
	const context = { props } as ImageRouteContext;
	const response = await GET(context);
	const bytes = await response.arrayBuffer();
	const image = sharp(bytes);
	const metadata = await image.metadata();
	expect(metadata).toMatchObject({ format: "jpeg", width: 1280, height: 640 });
});
