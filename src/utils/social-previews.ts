import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createElement } from "preact";
import satori, { type Font } from "satori";
import sharp from "sharp";
import { getPersonById } from "utils/api";
import type { PostInfo } from "types/index";
import {
	SocialPreview,
	type PreviewAuthor,
} from "components/social-preview/social-preview";

const PAGE_WIDTH = 1280;
const PAGE_HEIGHT = 640;

const monospaceFontPath = resolve(
	"src/assets/fonts/Roboto_Mono/RobotoMono-VariableFont_wght.ttf",
);
const monospaceFontUrl = pathToFileURL(monospaceFontPath);

const fontFiles = [
	{
		name: "Figtree",
		weight: 700,
		url: import.meta
			.resolve("@fontsource/figtree/files/figtree-latin-700-normal.woff"),
	},
	{
		name: "Figtree",
		weight: 800,
		url: import.meta
			.resolve("@fontsource/figtree/files/figtree-latin-800-normal.woff"),
	},
	{
		name: "Noto Symbols",
		weight: 400,
		url: import.meta
			.resolve("@fontsource/noto-sans-symbols-2/files/noto-sans-symbols-2-symbols-400-normal.woff"),
	},
	{
		name: "Noto Music",
		weight: 400,
		url: import.meta
			.resolve("@fontsource/noto-music/files/noto-music-music-400-normal.woff"),
	},
	{
		name: "Roboto Mono",
		weight: 400,
		url: monospaceFontUrl.href,
	},
] as const;

// Reuse the same font objects so Satori can cache parsed fonts between posts.
const fonts: Font[] = await Promise.all(
	fontFiles.map(async ({ name, weight, url }) => {
		const fontUrl = new URL(url);
		const data = await readFile(fontUrl);
		return { name, data, weight, style: "normal" };
	}),
);
const logoFile = resolve("src/assets/reikaze-full-logo.png");
const logoBuffer = await readFile(logoFile);
const logo = `data:image/png;base64,${logoBuffer.toString("base64")}`;

const authorCache = new Map<string, Promise<PreviewAuthor>>();

async function loadAuthor(id: string): Promise<PreviewAuthor> {
	const author = getPersonById(id);
	if (!author)
		throw new Error(`Cannot generate social preview: unknown author "${id}"`);
	const imageBuffer = await sharp(author.profileImgMeta.absoluteFSPath)
		.resize(90, 90)
		.jpeg()
		.toBuffer();
	return {
		id,
		name: author.name,
		image: `data:image/jpeg;base64,${imageBuffer.toString("base64")}`,
	};
}

async function renderPostPreviewToSvg(post: PostInfo): Promise<string> {
	const authorPromises = post.authors.map((id) => {
		let author = authorCache.get(id);
		if (!author) {
			author = loadAuthor(id);
			authorCache.set(id, author);
		}
		return author;
	});
	const authors = await Promise.all(authorPromises);
	const element = createElement(SocialPreview, {
		post,
		width: PAGE_WIDTH,
		height: PAGE_HEIGHT,
		logo,
		authors,
	});
	return satori(element, { width: PAGE_WIDTH, height: PAGE_HEIGHT, fonts });
}

export async function renderPostPreviewToJpeg(post: PostInfo): Promise<Buffer> {
	const svg = await renderPostPreviewToSvg(post);
	const svgBuffer = Buffer.from(svg);
	return sharp(svgBuffer).jpeg({ quality: 85 }).toBuffer();
}
