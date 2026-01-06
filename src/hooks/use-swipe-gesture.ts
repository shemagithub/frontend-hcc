import { useEffect, useRef } from "react";

interface SwipeGestureOptions {
	onSwipeLeft?: () => void;
	onSwipeRight?: () => void;
	onSwipeUp?: () => void;
	onSwipeDown?: () => void;
	threshold?: number;
	preventDefault?: boolean;
}

/**
 * Custom hook for handling swipe gestures on mobile devices
 *
 * @param options - Configuration options for swipe detection
 * @returns ref to attach to the element that should detect swipes
 *
 * @example
 * const swipeRef = useSwipeGesture({
 *   onSwipeLeft: () => console.log('Swiped left'),
 *   onSwipeRight: () => console.log('Swiped right'),
 *   threshold: 50
 * });
 *
 * return <div ref={swipeRef}>Swipe me!</div>;
 */
export function useSwipeGesture({
	onSwipeLeft,
	onSwipeRight,
	onSwipeUp,
	onSwipeDown,
	threshold = 50,
	preventDefault = true,
}: SwipeGestureOptions) {
	const ref = useRef<HTMLElement>(null);
	const startPos = useRef({ x: 0, y: 0 });
	const endPos = useRef({ x: 0, y: 0 });

	useEffect(() => {
		const element = ref.current;
		if (!element) return;

		const handleTouchStart = (e: TouchEvent) => {
			if (preventDefault) {
				e.preventDefault();
			}
			const touch = e.touches[0];
			startPos.current = { x: touch.clientX, y: touch.clientY };
		};

		const handleTouchEnd = (e: TouchEvent) => {
			if (preventDefault) {
				e.preventDefault();
			}
			const touch = e.changedTouches[0];
			endPos.current = { x: touch.clientX, y: touch.clientY };

			const deltaX = endPos.current.x - startPos.current.x;
			const deltaY = endPos.current.y - startPos.current.y;

			// Check if swipe is significant enough
			if (Math.abs(deltaX) < threshold && Math.abs(deltaY) < threshold) {
				return;
			}

			// Determine primary direction
			if (Math.abs(deltaX) > Math.abs(deltaY)) {
				// Horizontal swipe
				if (deltaX > 0) {
					onSwipeRight?.();
				} else {
					onSwipeLeft?.();
				}
			} else {
				// Vertical swipe
				if (deltaY > 0) {
					onSwipeDown?.();
				} else {
					onSwipeUp?.();
				}
			}
		};

		element.addEventListener("touchstart", handleTouchStart, { passive: !preventDefault });
		element.addEventListener("touchend", handleTouchEnd, { passive: !preventDefault });

		return () => {
			element.removeEventListener("touchstart", handleTouchStart);
			element.removeEventListener("touchend", handleTouchEnd);
		};
	}, [onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown, threshold, preventDefault]);

	return ref;
}
