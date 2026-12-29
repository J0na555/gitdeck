import type { PluginSettings } from "./types";

export interface WelcomeCopy {
	title: string;
	summary: string;
	steps: readonly string[];
}

export const WELCOME_TITLE = "Welcome to Gitdeck";

export const WELCOME_SUMMARY =
	"Gitdeck scans local git repositories and keeps a ranked dashboard note of what you are working on.";

export const WELCOME_STEPS = [
	"Choose which folders to scan in Gitdeck settings.",
	"Open the panel from the ribbon icon or the Open panel command.",
	"Optionally enable weekly notes and AI summaries.",
] as const;

export const WELCOME_COPY: WelcomeCopy = {
	title: WELCOME_TITLE,
	summary: WELCOME_SUMMARY,
	steps: WELCOME_STEPS,
};

/** Show the welcome modal only until the user has dismissed it once. */
export function shouldShowWelcome(settings: Pick<PluginSettings, "onboardingSeen">): boolean {
	return settings.onboardingSeen !== true;
}
