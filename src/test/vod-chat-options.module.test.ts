import type { VodChatOptions } from "$types/platforms/twitch/twitch.settings.types.ts";
import { afterEach, beforeEach, expect, jest, spyOn, test } from "bun:test";
import * as preact from "preact";

(globalThis as { __channel__?: string }).__channel__ = "canary";
const { default: VodChatOptionsModule } = await import("$twitch/modules/vod-chat-options/vod-chat-options.module.tsx");
const { clampFontSize, createOptionsStyle, DEFAULT_OPTIONS, isDefault, MAX_FONT_SIZE, MIN_FONT_SIZE } =
	await import("$twitch/modules/vod-chat-options/vod-chat-options.style.ts");
delete (globalThis as { __channel__?: string }).__channel__;

const originalDocument = Object.getOwnPropertyDescriptor(globalThis, "document");

beforeEach(() => {
	jest.useFakeTimers();
});

afterEach(() => {
	jest.useRealTimers();
	jest.restoreAllMocks();
	if (originalDocument) Object.defineProperty(globalThis, "document", originalDocument);
	else Reflect.deleteProperty(globalThis, "document");
});

class FakeElement {
	className = "";
	isConnected = false;
	readonly children: FakeElement[] = [];

	append(child: FakeElement) {
		child.isConnected = true;
		this.children.push(child);
	}

	remove() {
		this.isConnected = false;
	}
}

type RenderedNode = { props: { options: VodChatOptions; onChange: (changes: Partial<VodChatOptions>) => void } } | null;

function setup(options: Partial<VodChatOptions> = {}) {
	const settings = { vodChatOptionsEnabled: true, ...DEFAULT_OPTIONS, ...options };
	const saved: Partial<VodChatOptions>[] = [];
	const rendered: RenderedNode[] = [];
	let reply = Promise.resolve();
	Object.defineProperty(globalThis, "document", {
		configurable: true,
		value: { createElement: () => new FakeElement() },
	});
	spyOn(preact, "render").mockImplementation((node) => void rendered.push(node as RenderedNode));

	const settingsCache = {
		get: () => settings,
		updatePatch: async (changes: Partial<VodChatOptions>) => {
			saved.push(changes);
			await reply;
			Object.assign(settings, changes);
		},
	};
	const unused = {} as never;
	const module = new VodChatOptionsModule(
		unused,
		unused,
		settingsCache as never,
		unused,
		unused,
		unused,
		unused,
		unused,
		unused,
	);
	const [mount, refresh] = module.config.appliers.map(({ callback }) => callback as (value?: unknown) => void);
	const header = new FakeElement();
	mount([header]);
	return {
		module,
		settings,
		header,
		saved,
		rendered,
		mount,
		refresh,
		shown: () => rendered.at(-1)?.props.options,
		change: (changes: Partial<VodChatOptions>) => rendered.at(-1)?.props.onChange(changes),
		delayReply: () => {
			const { promise, resolve } = Promise.withResolvers<void>();
			reply = promise;
			return resolve;
		},
	};
}

test("keeps text sizes in the supported range", () => {
	expect(clampFontSize(MIN_FONT_SIZE - 1)).toBe(MIN_FONT_SIZE);
	expect(clampFontSize(MAX_FONT_SIZE + 1)).toBe(MAX_FONT_SIZE);
	expect(clampFontSize(17.4)).toBe(17);
	expect(clampFontSize(Number.NaN)).toBe(DEFAULT_OPTIONS.vodChatFontSize);
	expect(clampFontSize(undefined as never)).toBe(DEFAULT_OPTIONS.vodChatFontSize);
});

test("always uses the spacing of live chat", () => {
	expect(createOptionsStyle(DEFAULT_OPTIONS)).toContain("padding: 4px 16px");
	expect(createOptionsStyle(DEFAULT_OPTIONS)).toContain("font-size: 14px; line-height: 22px");
	const larger = createOptionsStyle({ ...DEFAULT_OPTIONS, vodChatFontSize: 20 });
	expect(larger).toContain("padding: 4px 16px");
	expect(larger).toContain("font-size: 20px; line-height: 1.5");
});

test("lets a message wrap after the colon instead of inside its first word", () => {
	expect(createOptionsStyle(DEFAULT_OPTIONS)).toContain('::after { content: "\\200B"; }');
});

test("hides timestamps only when they are turned off", () => {
	expect(createOptionsStyle(DEFAULT_OPTIONS)).not.toContain("display: none");
	const withoutTimestamps = createOptionsStyle({ ...DEFAULT_OPTIONS, vodChatTimestampsEnabled: false });
	expect(withoutTimestamps).toContain(".vod-message__header { display: none !important; }");
});

test("offers a reset only when an option was changed", () => {
	expect(isDefault(DEFAULT_OPTIONS)).toBe(true);
	expect(isDefault({ ...DEFAULT_OPTIONS, vodChatFontSize: 20 })).toBe(false);
	expect(isDefault({ ...DEFAULT_OPTIONS, vodChatTimestampsEnabled: false })).toBe(false);
});

test("adds the button to the header once and again after Twitch replaces the header", () => {
	const { module, header, mount, shown } = setup({ vodChatFontSize: 18 });
	expect(header.children).toHaveLength(1);
	expect(shown()).toEqual({ vodChatFontSize: 18, vodChatTimestampsEnabled: true });
	expect(module.config.enabled?.()).toBe(false);

	header.children[0].isConnected = false;
	expect(module.config.enabled?.()).toBe(true);
	const nextHeader = new FakeElement();
	mount([nextHeader]);
	expect(nextHeader.children).toHaveLength(1);
});

test("shows every change at once and saves them together", () => {
	const { change, shown, saved } = setup();
	change({ vodChatFontSize: 15 });
	change({ vodChatFontSize: 16 });
	change({ vodChatTimestampsEnabled: false });
	expect(shown()).toEqual({ vodChatFontSize: 16, vodChatTimestampsEnabled: false });
	expect(saved).toEqual([]);
	jest.advanceTimersByTime(1000);
	expect(saved).toEqual([{ vodChatFontSize: 16, vodChatTimestampsEnabled: false }]);
});

test("keeps a newer change when an older save is confirmed", async () => {
	const { change, shown, refresh, delayReply } = setup();
	const confirm = delayReply();
	change({ vodChatFontSize: 16 });
	jest.advanceTimersByTime(1000);
	change({ vodChatFontSize: 17 });
	confirm();
	await Promise.resolve();
	await Promise.resolve();
	refresh();
	expect(shown()?.vodChatFontSize).toBe(17);
});

test("follows a change from another tab, also after its own save", async () => {
	const { settings, change, refresh, shown } = setup();
	change({ vodChatFontSize: 16 });
	jest.advanceTimersByTime(1000);
	for (let i = 0; i < 5; i++) await Promise.resolve();
	Object.assign(settings, { vodChatFontSize: 22, vodChatTimestampsEnabled: false });
	refresh();
	expect(shown()).toEqual({ vodChatFontSize: 22, vodChatTimestampsEnabled: false });
});

test("turning the setting off removes the button and its style", () => {
	const { module, settings, header, refresh, rendered } = setup({ vodChatFontSize: 20 });
	settings.vodChatOptionsEnabled = false;
	refresh();
	expect(rendered.at(-1)).toBeNull();
	expect(header.children[0].isConnected).toBe(false);
	expect(module.config.enabled?.()).toBe(false);

	settings.vodChatOptionsEnabled = true;
	expect(module.config.enabled?.()).toBe(true);
});
