import { App, Modal } from "obsidian";
import { WELCOME_COPY } from "./onboarding";

export class WelcomeModal extends Modal {
	private dismissed = false;

	constructor(
		app: App,
		private readonly openSettings: () => void,
		private readonly onDismiss: () => void,
	) {
		super(app);
	}

	override onOpen(): void {
		const { contentEl } = this;
		contentEl.empty();

		this.titleEl.setText(WELCOME_COPY.title);
		contentEl.createEl("p", { text: WELCOME_COPY.summary });

		const steps = contentEl.createEl("ol");
		for (const step of WELCOME_COPY.steps) {
			steps.createEl("li", { text: step });
		}

		const buttons = contentEl.createDiv({ cls: "modal-button-container" });

		const laterButton = buttons.createEl("button", { text: "Later" });
		laterButton.addEventListener("click", () => this.close());

		const openButton = buttons.createEl("button", {
			cls: "mod-cta",
			text: "Open settings",
		});
		openButton.addEventListener("click", () => {
			this.openSettings();
			this.close();
		});
	}

	override onClose(): void {
		this.contentEl.empty();
		if (this.dismissed) return;
		this.dismissed = true;
		this.onDismiss();
	}
}
