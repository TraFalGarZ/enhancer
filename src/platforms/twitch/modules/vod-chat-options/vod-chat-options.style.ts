import { TWITCH_DEFAULT_SETTINGS } from "$twitch/twitch.constants.ts";
import type { VodChatOptions } from "$types/platforms/twitch/twitch.settings.types.ts";

export const MIN_FONT_SIZE = 10;
export const MAX_FONT_SIZE = 24;
/** What Twitch itself shows, so these values need no style. */
export const DEFAULT_OPTIONS: VodChatOptions = {
	vodChatFontSize: TWITCH_DEFAULT_SETTINGS.vodChatFontSize,
	vodChatTimestampsEnabled: TWITCH_DEFAULT_SETTINGS.vodChatTimestampsEnabled,
};

const CHAT_SELECTOR = ".video-chat__message-list-wrapper ul";

export function clampFontSize(size: number): number {
	if (!Number.isFinite(size)) return DEFAULT_OPTIONS.vodChatFontSize;
	return Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, Math.round(size)));
}

export function createOptionsStyle({ vodChatFontSize, vodChatTimestampsEnabled }: VodChatOptions): string {
	// Twitch sets the 12px and the layout of its timestamps with !important.
	const rules: string[] = [];
	if (vodChatFontSize !== DEFAULT_OPTIONS.vodChatFontSize) {
		rules.push(
			`${CHAT_SELECTOR} { font-size: ${vodChatFontSize}px; line-height: 1.5; }`,
			`${CHAT_SELECTOR} .vod-message__header p { font-size: calc(1em * 12 / 14) !important; }`,
		);
	}
	if (!vodChatTimestampsEnabled) rules.push(`${CHAT_SELECTOR} .vod-message__header { display: none !important; }`);
	return rules.join("\n");
}
