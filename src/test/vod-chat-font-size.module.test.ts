import { afterEach, beforeEach, expect, jest, spyOn, test } from "bun:test";
import * as preact from "preact";

(globalThis as { __channel__?: string }).__channel__ = "canary";
const { default: VodChatFontSizeModule } =
	await import("$twitch/modules/vod-chat-font-size/vod-chat-font-size.module.tsx");
const { clampFontSize, createFontSizeStyle, DEFAULT_FONT_SIZE, MAX_FONT_SIZE, MIN_FONT_SIZE } =
	await import("$twitch/modules/vod-chat-font-size/vod-chat-font-size.style.ts");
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

type RenderedNode = { props: { size: number; onChange: (size: number) => void } } | null;

function setup(fontSize = DEFAULT_FONT_SIZE) {
	const settings = { vodChatFontSizeEnabled: true, vodChatFontSize: fontSize };
	const saved: number[] = [];
	const rendered: RenderedNode[] = [];
	let reply = Promise.resolve();
	Object.defineProperty(globalThis, "document", {
		configurable: true,
		value: { createElement: () => new FakeElement() },
	});
	spyOn(preact, "render").mockImplementation((node) => void rendered.push(node as RenderedNode));

	const settingsCache = {
		get: () => settings,
		updateKey: async (_key: string, value: number) => {
			saved.push(value);
			await reply;
			settings.vodChatFontSize = value;
		},
	};
	const unused = {} as never;
	const module = new VodChatFontSizeModule(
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
		size: () => rendered.at(-1)?.props.size,
		change: (size: number) => rendered.at(-1)?.props.onChange(size),
		delayReply: () => {
			const { promise, resolve } = Promise.withResolvers<void>();
			reply = promise;
			return resolve;
		},
	};
}

test("keeps sizes in the supported range", () => {
	expect(clampFontSize(MIN_FONT_SIZE - 1)).toBe(MIN_FONT_SIZE);
	expect(clampFontSize(MAX_FONT_SIZE + 1)).toBe(MAX_FONT_SIZE);
	expect(clampFontSize(17.4)).toBe(17);
	expect(clampFontSize(Number.NaN)).toBe(DEFAULT_FONT_SIZE);
	expect(clampFontSize(undefined as never)).toBe(DEFAULT_FONT_SIZE);
});

test("adds no style for the size of Twitch", () => {
	expect(createFontSizeStyle(DEFAULT_FONT_SIZE)).toBe("");
	expect(createFontSizeStyle(20)).toContain("font-size: 20px");
});

test("adds the button to the header once and again after Twitch replaces the header", () => {
	const { module, header, mount, size } = setup(18);
	expect(header.children).toHaveLength(1);
	expect(size()).toBe(18);
	expect(module.config.enabled?.()).toBe(false);

	header.children[0].isConnected = false;
	expect(module.config.enabled?.()).toBe(true);
	const nextHeader = new FakeElement();
	mount([nextHeader]);
	expect(nextHeader.children).toHaveLength(1);
});

test("shows each step at once and saves only the last one", () => {
	const { change, size, saved } = setup();
	change(15);
	change(16);
	expect(size()).toBe(16);
	expect(saved).toEqual([]);
	jest.advanceTimersByTime(1000);
	expect(saved).toEqual([16]);
});

test("keeps a newer size when an older save is confirmed", async () => {
	const { change, size, refresh, delayReply } = setup();
	const confirm = delayReply();
	change(16);
	jest.advanceTimersByTime(1000);
	change(17);
	confirm();
	await Promise.resolve();
	await Promise.resolve();
	refresh();
	expect(size()).toBe(17);
});

test("follows a size saved in another tab", () => {
	const { settings, refresh, size } = setup();
	settings.vodChatFontSize = 22;
	refresh();
	expect(size()).toBe(22);
});

test("turning the setting off removes the button and its style", () => {
	const { module, settings, header, refresh, rendered } = setup(20);
	settings.vodChatFontSizeEnabled = false;
	refresh();
	expect(rendered.at(-1)).toBeNull();
	expect(header.children[0].isConnected).toBe(false);
	expect(module.config.enabled?.()).toBe(false);

	settings.vodChatFontSizeEnabled = true;
	expect(module.config.enabled?.()).toBe(true);
});
