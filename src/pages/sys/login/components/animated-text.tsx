import { useEffect, useState } from "react";
import { cn } from "@/utils";

interface AnimatedTextProps {
	title: string;
	subtitle: string;
	className?: string;
}

export function AnimatedText({ title, subtitle, className }: AnimatedTextProps) {
	const [titleText, setTitleText] = useState("");
	const [subtitleText, setSubtitleText] = useState("");
	const [titleIndex, setTitleIndex] = useState(0);
	const [subtitleIndex, setSubtitleIndex] = useState(0);
	const [showCursor, setShowCursor] = useState(true);

	// Typing effect for title
	useEffect(() => {
		if (titleIndex < title.length) {
			const timer = setTimeout(() => {
				setTitleText((prev) => prev + title[titleIndex]);
				setTitleIndex((prev) => prev + 1);
			}, 100); // Speed of typing

			return () => clearTimeout(timer);
		}
	}, [titleIndex, title]);

	// Start typing subtitle after title is complete
	useEffect(() => {
		if (titleIndex === title.length && subtitleIndex === 0) {
			const timer = setTimeout(() => {
				setSubtitleIndex(1);
			}, 500); // Delay before starting subtitle

			return () => clearTimeout(timer);
		}
	}, [titleIndex, title.length, subtitleIndex]);

	// Typing effect for subtitle
	useEffect(() => {
		if (subtitleIndex > 0 && subtitleIndex <= subtitle.length) {
			const timer = setTimeout(() => {
				setSubtitleText((prev) => prev + subtitle[subtitleIndex - 1]);
				setSubtitleIndex((prev) => prev + 1);
			}, 80); // Slightly faster for subtitle

			return () => clearTimeout(timer);
		}
	}, [subtitleIndex, subtitle]);

	// Cursor blinking effect
	useEffect(() => {
		const interval = setInterval(() => {
			setShowCursor((prev) => !prev);
		}, 500);

		return () => clearInterval(interval);
	}, []);

	return (
		<div className={cn("absolute inset-0 flex flex-col items-center justify-center text-white p-8", className)}>
			<div className="text-center max-w-2xl">
				<h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
					{titleText}
					{titleIndex < title.length && <span className={cn("animate-pulse", !showCursor && "opacity-0")}>|</span>}
				</h1>
				{subtitleIndex > 0 && (
					<p className="text-lg md:text-xl text-white/90 leading-relaxed">
						{subtitleText}
						{subtitleIndex <= subtitle.length && (
							<span className={cn("animate-pulse", !showCursor && "opacity-0")}>|</span>
						)}
					</p>
				)}
			</div>
		</div>
	);
}
