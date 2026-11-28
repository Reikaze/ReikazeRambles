# Writing and deploying Reikaze Rambles

This guide covers publishing posts on Reikaze's personal blog, following the post-writing workflow from Playful Programming. All posts use the existing author profile in [`content/reikaze/index.md`](./content/reikaze/index.md).

1. [Writing a blog post](#writing-a-blog-post)
2. [Deploying the site](#deploying-the-site)

## Writing a blog post

### Set up a local preview

Use Node.js 24, version 24.16.0 or newer, and the pnpm version specified in [`package.json`](./package.json). If you use nvm, run these commands from the repository root:

```sh
nvm install
nvm use
npm install --global pnpm@11.24.0
pnpm install
pnpm dev
```

Open the local URL printed by Astro. Keep the development server running while you write to preview your changes.

### Create the post

Give each post its own folder inside `content/reikaze/posts/`, with a Markdown file named `index.md`:

```text
content/reikaze/posts/my-new-review/
├── index.md
└── cover.jpg
```

The folder name becomes the post's URL: `/posts/my-new-review`. Choose a unique, lowercase name with hyphens, and keep it stable after publishing so existing links keep working.

Start `index.md` with metadata between two `---` lines, followed by the post itself:

```markdown
---
{
  title: "My New Review",
  description: "A short summary of what this review covers.",
  published: "2026-11-28",
  tags: ["Review", "Visual Novels"],
}
---

Start with your introduction here.

## Story

Write the first section of your review.

![The game's opening scene, showing the protagonist at the station](./cover.jpg)

## Final thoughts

Wrap up with your impressions.
```

`title` and `published` are required. Use a date such as `2026-11-28`, or an ISO timestamp with a timezone when you need a specific time. The site displays the title automatically, so start the body with your introduction and use `##` for its main sections.

The other useful metadata fields are:

| Field          | When to use it                                                                                                                                 |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `description`  | A short summary for article cards and search metadata. If omitted, the site uses an excerpt from the body.                                     |
| `tags`         | Topics readers can filter by in search. Reuse existing spellings and capitalization to keep related posts together. Defaults to an empty list. |
| `edited`       | The date of a later update, using the same date format as `published`.                                                                         |
| `originalLink` | The original article URL when republishing your writing from another site. This also becomes the page's canonical URL.                         |

The author is inferred from the `reikaze` folder, so you can leave out the `authors` field.

### Add images and video

Keep images beside the post's `index.md` and reference them with relative paths, as in `./cover.jpg` above. Write alt text that explains what the image contributes to the post.

For a local video, keep the file in the same folder and include playback controls:

```html
<video
	src="./gameplay.mp4"
	controls
	title="Gameplay showing the dialogue choices"
></video>
```

You can also embed a YouTube video with an iframe:

```html
<iframe
	src="https://www.youtube.com/embed/VIDEO_ID"
	title="Review video"
></iframe>
```

Replace `VIDEO_ID` with the video's ID. The site presents supported iframe embeds as click-to-load previews.

### Preview before publishing

Open your post's `/posts/my-new-review` route in the local preview. Check the title, date, images, links, and layout on a narrow screen as well as a larger one. Open `/search` and confirm the post appears for its title and tags.

If a new post or metadata change doesn't appear, restart `pnpm dev` so the content list and search index are refreshed.

Keep unfinished posts on a local branch until you're ready to publish. A future `published` date does **not** schedule a post: posts included in a deployment become available immediately. Likewise, `noindex` is not a private draft mode; it still generates a public page.

## Deploying the site

The site builds to static files in `dist/` and publishes to [reikazerambles.com](https://reikazerambles.com). Search runs in the browser using an index generated during that same build.

### Check the production build locally

From the repository root, run:

```sh
pnpm run build
pnpm preview
```

Open the preview URL printed by Astro and check the post and search again. Astro generates social preview images during every build, locally and in CI. You don't need to commit `dist/` or `public/content`.

Each post's share image is also available in the development server at `/generated/<post-folder-name>.twitter-preview.jpg`. For example, open `/generated/blue-lock-vol-1-manga-review-manga.twitter-preview.jpg` to preview an existing post's card. The [Astro image route](./src/pages/generated/[postid].twitter-preview.jpg.ts) renders the [card component](./src/components/social-preview/social-preview.tsx) to SVG with Satori, then converts it to a 1280 × 640 JPEG with Sharp. Fonts, the logo, and the author photo are loaded locally, so image generation needs no browser or remote font requests.

### Publish an update

1. Commit your post's `index.md` and any images or videos alongside it.
2. Push or merge the changes into `main` on GitHub.
3. Open the repository's **Actions** tab and find the **Deploy Preview** workflow. Despite its name, this is the production deployment, configured in [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml).
4. Wait for the build and deployment to finish, then check the post and search on the live site.

The workflow installs dependencies, generates social preview images, builds the site and search index, and publishes `dist/` to the `gh-pages` branch. It uses GitHub's automatic `GITHUB_TOKEN`; there are no additional deployment secrets to supply for this workflow.

If a deployment fails, open the failed step in Actions for its error output. Fix the source and push the correction to `main`, or rerun the workflow if the failure was temporary. Edit posts on your source branch rather than editing the generated `gh-pages` files.

### Set up GitHub Pages for the first deployment

These settings only need to be configured when setting up the repository's hosting:

1. Enable GitHub Actions for the repository and push a commit to `main` so the deployment workflow creates the `gh-pages` branch.
2. In **Settings → Pages**, choose **Deploy from a branch**, select `gh-pages` and `/(root)`, and save. This matches the existing workflow's branch-based publishing approach. See [GitHub's publishing-source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
3. Set the custom domain to `reikazerambles.com`, configure its DNS using [GitHub's custom-domain guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site), and enable **Enforce HTTPS** when available. The workflow preserves that domain by writing a `CNAME` file with each deployment.

If you move the blog to a different domain, update the workflow's `cname` setting and the production URL in [`src/constants/site-config.ts`](./src/constants/site-config.ts), along with the Pages and DNS settings.
