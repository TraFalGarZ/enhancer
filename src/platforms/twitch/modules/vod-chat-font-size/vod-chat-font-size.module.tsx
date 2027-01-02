import TwitchModule from "$twitch/twitch.module.ts";
import type { TwitchModuleConfig } from "$types/shared/module/module.types.ts";
import { render } from "preact";
import { VodChatFontSizeComponent } from "./vod-chat-font-size.component.tsx";
import { clampFontSize } from "./vod-chat-font-size.style.ts";

const SAVE_DELAY_MS = 300;

export default class VodChatFontSizeModule extends TwitchModule {
	readonly config: TwitchModuleConfig = {
		name: "vod-chat-font-size",
		appliers: [
			{
				type: "selector",
				selectors: [".video-chat__header"],
				callback: ([header]) => this.mount(header),
				key: "vod-chat-font-size",
			},
			{
				type: "event",
				event: "extension:settings-refresh",
				callback: this.handleSettingsRefresh.bind(this),
				key: "vod-chat-font-size-settings",
			},
		],
		enabled: () => this.settings().vodChatFontSizeEnabled && !this.container?.isConnected,
	};

	private container: HTMLElement | null = null;
	private unsavedSize: number | undefined;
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
		if (!this.settings().vodChatFontSizeEnabled) this.unmount();
		else this.renderComponent();
	}

	private renderComponent(): void {
		if (!this.container?.isConnected) return;
		const size = this.unsavedSize ?? clampFontSize(this.settings().vodChatFontSize);
		render(<VodChatFontSizeComponent size={size} onChange={this.changeSize} />, this.container);
	}

	private readonly changeSize = (size: number): void => {
		this.unsavedSize = clampFontSize(size);
		this.renderComponent();
		// The slider reports every step, and each save goes to all open tabs.
		clearTimeout(this.saveTimer);
		this.saveTimer = setTimeout(() => void this.saveSize(), SAVE_DELAY_MS);
	};

	private async saveSize(): Promise<void> {
		const size = this.unsavedSize;
		if (size === undefined) return;
		try {
			await this.updateSetting("vodChatFontSize", size);
			if (this.unsavedSize === size) this.unsavedSize = undefined;
		} catch (error) {
			this.logger.warn("Failed to save the text size of the VOD chat", error);
		}
	}
}
