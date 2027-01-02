import { TooltipComponent } from "$shared/components/tooltip/tooltip.component.tsx";
import { t, textDirection } from "$shared/i18n/i18n.ts";
import { ACCENT } from "$shared/theme/accent.ts";
import type { VodChatOptions } from "$types/platforms/twitch/twitch.settings.types.ts";
import { useEffect, useRef, useState } from "preact/hooks";
import styled from "styled-components";
import {
	createOptionsStyle,
	DEFAULT_OPTIONS,
	isDefault,
	MAX_FONT_SIZE,
	MIN_FONT_SIZE,
} from "./vod-chat-options.style.ts";

interface VodChatOptionsComponentProps {
	options: VodChatOptions;
	onChange: (changes: Partial<VodChatOptions>) => void;
}

interface TextSizeOptionProps {
	size: number;
	onChange: (size: number) => void;
}

interface ToggleOptionProps {
	label: string;
	checked: boolean;
	onChange: (checked: boolean) => void;
}

export function VodChatOptionsComponent({ options, onChange }: VodChatOptionsComponentProps) {
	const [open, setOpen] = useState(false);
	const rootRef = useRef<HTMLDivElement>(null);
	const triggerRef = useRef<HTMLButtonElement>(null);

	useEffect(() => {
		if (!open) return;
		const closeOutside = (event: Event) => {
			if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
		};
		document.addEventListener("pointerdown", closeOutside, true);
		return () => document.removeEventListener("pointerdown", closeOutside, true);
	}, [open]);

	const handleKey = (event: KeyboardEvent) => {
		// Twitch also uses the arrow keys and space to control the video.
		event.stopPropagation();
		if (event.key !== "Escape" || !open) return;
		setOpen(false);
		triggerRef.current?.focus();
	};

	return (
		<Root ref={rootRef} onKeyDown={handleKey}>
			<style>{createOptionsStyle(options)}</style>
			<TooltipComponent content={t("stream.vodChatOptions.title")} position="left">
				<IconButton
					ref={triggerRef}
					type="button"
					aria-label={t("stream.vodChatOptions.title")}
					aria-haspopup="dialog"
					aria-expanded={open}
					onClick={() => setOpen(!open)}
				>
					<GearIcon />
				</IconButton>
			</TooltipComponent>
			{open && (
				<Panel role="dialog" aria-label={t("stream.vodChatOptions.title")}>
					<Content dir={textDirection()}>
						<TextSizeOption
							size={options.vodChatFontSize}
							onChange={(vodChatFontSize) => onChange({ vodChatFontSize })}
						/>
						<ToggleOption
							label={t("stream.vodChatOptions.timestamps")}
							checked={options.vodChatTimestampsEnabled}
							onChange={(vodChatTimestampsEnabled) => onChange({ vodChatTimestampsEnabled })}
						/>
						<ResetButton type="button" disabled={isDefault(options)} onClick={() => onChange(DEFAULT_OPTIONS)}>
							{t("stream.vodChatOptions.reset")}
						</ResetButton>
					</Content>
				</Panel>
			)}
		</Root>
	);
}

function TextSizeOption({ size, onChange }: TextSizeOptionProps) {
	return (
		<div>
			<Row>
				{t("stream.vodChatOptions.textSize")}
				<span>{size}</span>
			</Row>
			<Controls>
				<IconButton
					type="button"
					aria-label={t("stream.vodChatOptions.smallerText")}
					disabled={size <= MIN_FONT_SIZE}
					onClick={() => onChange(size - 1)}
				>
					<Letter $size={13}>A</Letter>
				</IconButton>
				<input
					type="range"
					aria-label={t("stream.vodChatOptions.textSize")}
					min={MIN_FONT_SIZE}
					max={MAX_FONT_SIZE}
					value={size}
					onInput={(event) => onChange(event.currentTarget.valueAsNumber)}
				/>
				<IconButton
					type="button"
					aria-label={t("stream.vodChatOptions.largerText")}
					disabled={size >= MAX_FONT_SIZE}
					onClick={() => onChange(size + 1)}
				>
					<Letter $size={22}>A</Letter>
				</IconButton>
			</Controls>
		</div>
	);
}

function ToggleOption({ label, checked, onChange }: ToggleOptionProps) {
	return (
		<Row as="label">
			{label}
			<Switch
				type="checkbox"
				role="switch"
				checked={checked}
				aria-checked={checked}
				onChange={(event) => onChange(event.currentTarget.checked)}
			/>
		</Row>
	);
}

function GearIcon() {
	return (
		<svg
			width="20"
			height="20"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<circle cx="12" cy="12" r="3" />
			<path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
		</svg>
	);
}

/* Positioned in the chat column. The direction of the page decides the side, not the language of Enhancer. */
const Root = styled.div`
	position: absolute;
	top: 0;
	inset-inline-end: 1rem;
	z-index: 12;
	display: flex;
	align-items: center;
	height: 5rem;
	color: var(--color-text-base);
`;

const IconButton = styled.button`
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
	width: 32px;
	height: 32px;
	padding: 0;
	border: none;
	border-radius: var(--border-radius-rounded, 9000px);
	background: transparent;
	color: inherit;
	cursor: pointer;

	&:hover:not(:disabled),
	&[aria-expanded="true"] {
		background: var(--color-background-button-text-hover);
	}

	&:focus-visible {
		outline: 2px solid var(--color-border-input-focus);
	}

	&:disabled {
		opacity: 0.4;
		cursor: default;
	}
`;

const Panel = styled.div`
	position: absolute;
	top: calc(100% - 4px);
	inset-inline-end: 0;
	box-sizing: border-box;
	width: 260px;
	padding: 12px;
	border: 1px solid var(--color-border-base);
	border-radius: var(--border-radius-large);
	background: var(--color-background-base);
	box-shadow: var(--shadow-elevation-2);
	font-size: 14px;
`;

const Content = styled.div`
	display: flex;
	flex-direction: column;
	gap: 12px;
`;

const Row = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
	padding: 0 4px;
	font-weight: 600;
`;

const Controls = styled.div`
	display: flex;
	align-items: center;
	gap: 4px;

	input {
		flex: 1;
		min-width: 0;
		accent-color: ${ACCENT.base};
		cursor: pointer;
	}
`;

const Switch = styled.input`
	position: relative;
	flex-shrink: 0;
	width: 34px;
	height: 20px;
	margin: 0;
	appearance: none;
	border-radius: 10px;
	background: #83838f;
	cursor: pointer;
	transition: background 0.15s;

	&::before {
		content: "";
		position: absolute;
		inset-block-start: 3px;
		inset-inline-start: 3px;
		width: 14px;
		height: 14px;
		border-radius: 50%;
		background: #fff;
		transition: inset-inline-start 0.15s;
	}

	&:checked {
		background: ${ACCENT.base};
	}

	&:checked::before {
		inset-inline-start: 17px;
	}

	&:focus-visible {
		outline: 2px solid var(--color-border-input-focus);
		outline-offset: 2px;
	}
`;

const Letter = styled.span<{ $size: number }>`
	font-size: ${({ $size }) => $size}px;
	font-weight: 600;
	line-height: 1;
`;

const ResetButton = styled.button`
	padding: 6px 12px;
	border: none;
	border-radius: var(--border-radius-rounded, 9000px);
	background: var(--color-background-button-secondary-default);
	color: inherit;
	font: inherit;
	font-size: 13px;
	font-weight: 600;
	text-align: center;
	cursor: pointer;

	&:hover:not(:disabled) {
		background: var(--color-background-button-secondary-hover);
	}

	&:focus-visible {
		outline: 2px solid var(--color-border-input-focus);
	}

	&:disabled {
		opacity: 0.5;
		cursor: default;
	}
`;
