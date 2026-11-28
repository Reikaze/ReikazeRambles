beforeEach(() => {
	vi.resetModules();
	vi.stubEnv("SITE_URL", undefined);
	vi.stubEnv("VERCEL_URL", undefined);
});

afterEach(() => {
	vi.unstubAllEnvs();
});

describe("robots.txt", () => {
	it("allows crawling in production and advertises the production sitemap", async () => {
		vi.stubEnv("BUILD_ENV", "production");
		const { GET } = await import("../pages/robots.txt");
		const response = GET();
		const body = await response.text();

		expect(response.status).toBe(200);
		expect(body).toContain("User-agent: *\nAllow: /");
		expect(body).not.toContain("Disallow:");
		expect(body).toContain(
			"Sitemap: https://reikazerambles.com/sitemap-index.xml",
		);
	});

	it("allows crawling when the deployment uses the default build environment", async () => {
		vi.stubEnv("BUILD_ENV", undefined);
		const { GET } = await import("../pages/robots.txt");
		const response = GET();
		const body = await response.text();

		expect(body).toContain("User-agent: *\nAllow: /");
		expect(body).not.toContain("Disallow:");
	});

	it("disallows crawling in beta", async () => {
		vi.stubEnv("BUILD_ENV", "beta");
		const { GET } = await import("../pages/robots.txt");
		const response = GET();
		const body = await response.text();

		expect(body).toContain("User-agent: *\nDisallow: /");
		expect(body).not.toContain("\nAllow:");
	});

	it("disallows crawling in development", async () => {
		vi.stubEnv("BUILD_ENV", "development");
		const { GET } = await import("../pages/robots.txt");
		const response = GET();
		const body = await response.text();

		expect(body).toContain("User-agent: *\nDisallow: /");
		expect(body).not.toContain("\nAllow:");
	});
});
