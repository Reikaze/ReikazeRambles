import type { PostInfo } from "types/index";

export interface PreviewAuthor {
	id: string;
	name: string;
	image: string;
}

interface SocialPreviewProps {
	post: PostInfo;
	width: number;
	height: number;
	logo: string;
	authors: PreviewAuthor[];
}

export const SocialPreview = ({
	post,
	width,
	height,
	logo,
	authors,
}: SocialPreviewProps) => {
	const titleSize = Math.max(
		48,
		Math.min(72, Math.round(width / post.title.length) * 3),
	);
	const authorNames = authors.map((author) => author.name).join(", ");
	return (
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				width,
				height,
				boxSizing: "border-box",
				padding: 64,
				gap: 48,
				fontFamily: "Figtree",
				fontWeight: 700,
				color: "#00344D",
				backgroundColor: "#A4D9FF",
				backgroundImage:
					"radial-gradient(ellipse 100% 100% at 0% 100%, #C8E6FF, #C8E6FFA8 50%, #C8E6FF00)",
			}}
		>
			<div
				style={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "flex-start",
					flexGrow: 1,
				}}
			>
				<img
					src={logo}
					width={400}
					style={{ objectFit: "contain" }}
					alt="Reikaze Rambles"
				/>
				<div
					style={{
						display: "flex",
						alignItems: "center",
						padding: "8px 32px",
						height: 80,
						boxSizing: "border-box",
						borderRadius: 64,
						backgroundColor: "#C8E6FF",
						fontSize: 36,
					}}
				>
					reikazerambles.com
				</div>
			</div>
			<h1
				style={{
					margin: 2,
					maxWidth: "100%",
					fontSize: titleSize,
					fontWeight: 800,
					lineHeight: 1.2,
					WebkitTextStroke: "4px #E5F2FF",
					paintOrder: "stroke fill",
				}}
			>
				{post.title}
			</h1>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					gap: 24,
					flexShrink: 0,
				}}
			>
				<div style={{ display: "flex" }}>
					{authors.map((author, index) => (
						<img
							key={author.id}
							src={author.image}
							alt=""
							width={102}
							height={102}
							style={{
								boxSizing: "border-box",
								border: "6px solid white",
								borderRadius: "50%",
								marginLeft: index ? -50 : 0,
							}}
						/>
					))}
				</div>
				<div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
					<span style={{ fontSize: 36 }}>{authorNames}</span>
					<span style={{ fontSize: 32, color: "#006590" }}>
						{post.publishedMeta} · {post.wordCount.toLocaleString("en")} words
					</span>
				</div>
			</div>
		</div>
	);
};
