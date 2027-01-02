import { TWITCH_DEFAULT_SETTINGS } from "$twitch/twitch.constants.ts";

export const MIN_FONT_SIZE = 10;
export const MAX_FONT_SIZE = 24;
/** The size Twitch itself uses in this chat. */
export const DEFAULT_FONT_SIZE = TWITCH_DEFAULT_SETTINGS.vodChatFontSize;

const CHAT_SELECTOR = ".video-chat__message-list-wrapper ul";

export function clampFontSize(size: number): number {
	if (!Number.isFinite(size)) return DEFAULT_FONT_SIZE;
	return Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, Math.round(size)));
}

export function createFontSizeStyle(size: number): string {
	if (size === DEFAULT_FONT_SIZE) return "";
	// Twitch sets 12px on the timestamps, next to 14px messages, and marks it as important.
	return `
		${CHAT_SELECTOR} { font-size: ${size}px; line-height: 1.5; }
		${CHAT_SELECTOR} .vod-message__header p { font-size: calc(1em * 12 / 14) !important; }
	`;
}
