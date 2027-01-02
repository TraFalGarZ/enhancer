import { TooltipComponent } from "$shared/components/tooltip/tooltip.component.tsx";
import { t, textDirection } from "$shared/i18n/i18n.ts";
import { ACCENT } from "$shared/theme/accent.ts";
import { useEffect, useRef, useState } from "preact/hooks";
import styled from "styled-components";
import { createFontSizeStyle, DEFAULT_FONT_SIZE, MAX_FONT_SIZE, MIN_FONT_SIZE } from "./vod-chat-font-size.style.ts";

interface VodChatFontSizeComponentProps {
	size: number;
	onChange: (size: number) => void;
}

export function VodChatFontSizeComponent({ size, onChange }: VodChatFontSizeComponentProps) {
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
			<style>{createFontSizeStyle(size)}</style>
			<TooltipComponent content={t("stream.vodChatTextSize.open")} position="left">
				<IconButton
					ref={triggerRef}
					type="button"
					aria-label={t("stream.vodChatTextSize.open")}
					aria-haspopup="dialog"
					aria-expanded={open}
					onClick={() => setOpen(!open)}
				>
					<GearIcon />
				</IconButton>
			</TooltipComponent>
			{open && (
				<Panel role="dialog" aria-label={t("stream.vodChatTextSize.title")}>
					<Content dir={textDirection()}>
						<Title>
							{t("stream.vodChatTextSize.title")}
							<span>{size}</span>
						</Title>
						<Controls>
							<IconButton
								type="button"
								aria-label={t("stream.vodChatTextSize.smaller")}
								disabled={size <= MIN_FONT_SIZE}
								onClick={() => onChange(size - 1)}
							>
								<Letter $size={13}>A</Letter>
							</IconButton>
							<input
								type="range"
								aria-label={t("stream.vodChatTextSize.title")}
								min={MIN_FONT_SIZE}
								max={MAX_FONT_SIZE}
								value={size}
								onInput={(event) => onChange(event.currentTarget.valueAsNumber)}
							/>
							<IconButton
								type="button"
								aria-label={t("stream.vodChatTextSize.larger")}
								disabled={size >= MAX_FONT_SIZE}
								onClick={() => onChange(size + 1)}
							>
								<Letter $size={22}>A</Letter>
							</IconButton>
						</Controls>
						<ResetButton
							type="button"
							disabled={size === DEFAULT_FONT_SIZE}
							onClick={() => onChange(DEFAULT_FONT_SIZE)}
						>
							{t("stream.vodChatTextSize.reset")}
						</ResetButton>
					</Content>
				</Panel>
			)}
		</Root>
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
	gap: 8px;
`;

const Title = styled.div`
	display: flex;
	justify-content: space-between;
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
