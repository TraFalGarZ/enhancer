import TwitchModule from "$twitch/twitch.module.ts";
import type { VodChatOptions } from "$types/platforms/twitch/twitch.settings.types.ts";
import type { TwitchModuleConfig } from "$types/shared/module/module.types.ts";
import { render } from "preact";
import { VodChatOptionsComponent } from "./vod-chat-options.component.tsx";
import { clampFontSize } from "./vod-chat-options.style.ts";

const SAVE_DELAY_MS = 300;

export default class VodChatOptionsModule extends TwitchModule {
	readonly config: TwitchModuleConfig = {
		name: "vod-chat-options",
		appliers: [
			{
				type: "selector",
				selectors: [".video-chat__header"],
				callback: ([header]) => this.mount(header),
				key: "vod-chat-options",
			},
			{
				type: "event",
				event: "extension:settings-refresh",
				callback: this.handleSettingsRefresh.bind(this),
				key: "vod-chat-options-settings",
			},
		],
		enabled: () => this.settings().vodChatOptionsEnabled && !this.container?.isConnected,
	};

	private container: HTMLElement | null = null;
	private unsaved: Partial<VodChatOptions> = {};
	private saveTimer: ReturnType<typeof setTimeout> | undefined;

	private mount(header: Element): void {
		this.unmount();
		this.container = document.createElement("div");
		this.container.className = this.getId();
		header.append(this.container);
		this.renderComponent();
	}

	private unmount(): void {
		if (!this.container) return;
		render(null, this.container);
		this.container.remove();
		this.container = null;
	}

	private handleSettingsRefresh(): void {
		if (!this.settings().vodChatOptionsEnabled) this.unmount();
		else this.renderComponent();
	}

	private readOptions(): VodChatOptions {
		const { vodChatFontSize, vodChatTimestampsEnabled } = { ...this.settings(), ...this.unsaved };
		return { vodChatFontSize: clampFontSize(vodChatFontSize), vodChatTimestampsEnabled };
	}

	private renderComponent(): void {
		if (!this.container?.isConnected) return;
		render(<VodChatOptionsComponent options={this.readOptions()} onChange={this.changeOptions} />, this.container);
	}

	private readonly changeOptions = (changes: Partial<VodChatOptions>): void => {
		this.unsaved = { ...this.unsaved, ...changes };
		this.renderComponent();
		// The slider reports every step, and each save goes to all open tabs.
		clearTimeout(this.saveTimer);
		this.saveTimer = setTimeout(() => void this.saveOptions(), SAVE_DELAY_MS);
	};

	private async saveOptions(): Promise<void> {
		const changes = this.unsaved;
		try {
			await this.settingsCache().updatePatch(changes);
			if (this.unsaved === changes) this.unsaved = {};
		} catch (error) {
			this.logger.warn("Failed to save the VOD chat options", error);
		}
	}
}
