import { TWITCH_DEFAULT_SETTINGS } from "$twitch/twitch.constants.ts";
import type { VodChatOptions } from "$types/platforms/twitch/twitch.settings.types.ts";

export const MIN_FONT_SIZE = 10;
export const MAX_FONT_SIZE = 24;
/** What Twitch itself shows. */
export const DEFAULT_OPTIONS: VodChatOptions = {
	vodChatFontSize: TWITCH_DEFAULT_SETTINGS.vodChatFontSize,
	vodChatTimestampsEnabled: TWITCH_DEFAULT_SETTINGS.vodChatTimestampsEnabled,
};

const CHAT = ".video-chat__message-list-wrapper ul";
const MESSAGE = `${CHAT} .vod-message:not(.vod-message--user-notice)`;
const TIMESTAMP = `${CHAT} .vod-message__header`;

// The values of live chat. Twitch reserves a column for the menu of a message, here it opens in the free space.
// FrankerFaceZ rebuilds the messages and gives them its own padding with !important.
const LIVE_CHAT_SPACING = `
	${MESSAGE} { position: relative; padding: 4px 16px !important; }
	${MESSAGE} .video-chat__message-menu { position: absolute; top: 4px; inset-inline-end: 0; }
`;

// Twitch puts no space after the colon. Behind a long name, the first word would break in the middle.
const BREAK_AFTER_COLON = `${CHAT} .video-chat__message > span:first-child::after { content: "\\200B"; }`;

export function clampFontSize(size: number): number {
	if (!Number.isFinite(size)) return DEFAULT_OPTIONS.vodChatFontSize;
	return Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, Math.round(size)));
}

export function isDefault(options: VodChatOptions): boolean {
	return (
		options.vodChatFontSize === DEFAULT_OPTIONS.vodChatFontSize &&
		options.vodChatTimestampsEnabled === DEFAULT_OPTIONS.vodChatTimestampsEnabled
	);
}

export function createOptionsStyle({ vodChatFontSize, vodChatTimestampsEnabled }: VodChatOptions): string {
	// Live chat also has a fixed line height for its default size only.
	const lineHeight = vodChatFontSize === DEFAULT_OPTIONS.vodChatFontSize ? "22px" : "1.5";
	// Twitch sets the 12px and the layout of its timestamps with !important.
	const timestamp = vodChatTimestampsEnabled
		? `${TIMESTAMP} p { font-size: calc(1em * 12 / 14) !important; }`
		: `${TIMESTAMP} { display: none !important; }`;
	return `
		${LIVE_CHAT_SPACING}
		${BREAK_AFTER_COLON}
		${CHAT} { font-size: ${vodChatFontSize}px; line-height: ${lineHeight}; }
		${timestamp}
	`;
}
