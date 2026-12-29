import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { shouldShowWelcome, WELCOME_COPY } from "./onboarding.ts";
import type { PluginSettings } from "./types.ts";

type WelcomeSettings = Pick<PluginSettings, "onboardingSeen">;

describe("shouldShowWelcome", () => {
	it("shows the welcome modal for a fresh install", () => {
		assert.equal(shouldShowWelcome({ onboardingSeen: false }), true);
	});

	it("hides it once onboarding has been seen", () => {
		assert.equal(shouldShowWelcome({ onboardingSeen: true }), false);
	});

	it("treats a missing flag as not seen", () => {
		assert.equal(shouldShowWelcome({} as WelcomeSettings), true);
	});

	it("treats undefined as not seen", () => {
		assert.equal(shouldShowWelcome({ onboardingSeen: undefined } as unknown as WelcomeSettings), true);
	});

	it("treats a non-boolean value as not seen", () => {
		for (const value of ["true", 1, null]) {
			assert.equal(
				shouldShowWelcome({ onboardingSeen: value } as unknown as WelcomeSettings),
				true,
			);
		}
	});
});

describe("WELCOME_COPY", () => {
	it("names the plugin and lists the three setup steps", () => {
		assert.equal(WELCOME_COPY.title, "Welcome to Gitdeck");
		assert.match(WELCOME_COPY.summary, /git repositories/i);
		assert.equal(WELCOME_COPY.steps.length, 3);
	});
});
