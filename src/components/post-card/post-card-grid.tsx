import style from "./post-card-grid.module.scss";
import { PostCard, type PostCardInfo } from "./post-card";
import { UnicornInfo } from "types/index";
import { HTMLAttributes } from "preact/compat";
import { isDefined } from "utils/is-defined";

export interface PostGridProps extends HTMLAttributes<HTMLUListElement> {
	postsToDisplay: PostCardInfo[];
	postAuthors: Map<string, Pick<UnicornInfo, "id" | "name">>;
	postHeadingTag?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
}

export function PostCardGrid({
	postsToDisplay,
	postAuthors,
	postHeadingTag,
	...props
}: PostGridProps) {
	return (
		<ul {...props} class={style.list} role="list" id="post-list-container">
			{postsToDisplay.map((post) => {
				const authors = post.authors
					.map((id) => postAuthors.get(id))
					.filter(isDefined);

				return (
					<PostCard
						key={post.slug}
						post={post}
						authors={authors}
						headingTag={postHeadingTag}
					/>
				);
			})}
		</ul>
	);
}
