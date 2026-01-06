import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { cn } from "@/utils";

interface PullToRefreshProps {
	onRefresh: () => Promise<void> | void;
	children: React.ReactNode;
	className?: string;
	disabled?: boolean;
}

export function PullToRefresh({ onRefresh, children, className, disabled = false }: PullToRefreshProps) {
	const [isPulling, setIsPulling] = useState(false);
	const [isRefreshing, setIsRefreshing] = useState(false);
	const [pullDistance, setPullDistance] = useState(0);
	const startY = useRef(0);
	const currentY = useRef(0);
	const containerRef = useRef<HTMLDivElement>(null);

	const maxPullDistance = 80;
	const refreshThreshold = 60;

	useEffect(() => {
		const container = containerRef.current;
		if (!container || disabled) return;

		const handleTouchStart = (e: TouchEvent) => {
			if (container.scrollTop === 0) {
				startY.current = e.touches[0].clientY;
				setIsPulling(true);
			}
		};

		const handleTouchMove = (e: TouchEvent) => {
			if (!isPulling) return;

			currentY.current = e.touches[0].clientY;
			const distance = Math.max(0, currentY.current - startY.current);

			if (distance > 0) {
				e.preventDefault();
				setPullDistance(Math.min(distance, maxPullDistance));
			}
		};

		const handleTouchEnd = async () => {
			if (!isPulling) return;

			setIsPulling(false);

			if (pullDistance >= refreshThreshold && !isRefreshing) {
				setIsRefreshing(true);
				try {
					await onRefresh();
				} finally {
					setIsRefreshing(false);
				}
			}

			setPullDistance(0);
		};

		container.addEventListener("touchstart", handleTouchStart, { passive: false });
		container.addEventListener("touchmove", handleTouchMove, { passive: false });
		container.addEventListener("touchend", handleTouchEnd);

		return () => {
			container.removeEventListener("touchstart", handleTouchStart);
			container.removeEventListener("touchmove", handleTouchMove);
			container.removeEventListener("touchend", handleTouchEnd);
		};
	}, [isPulling, pullDistance, onRefresh, isRefreshing, disabled]);

	const pullProgress = pullDistance / maxPullDistance;
	const shouldRefresh = pullDistance >= refreshThreshold;

	return (
		<div ref={containerRef} className={cn("relative overflow-hidden", className)}>
			{/* Pull indicator */}
			<div
				className={cn(
					"absolute top-0 left-0 right-0 flex items-center justify-center transition-all duration-200",
					"bg-primary/5 border-b border-primary/10",
				)}
				style={{
					height: `${pullDistance}px`,
					transform: `translateY(-${maxPullDistance - pullDistance}px)`,
					opacity: pullDistance > 0 ? 1 : 0,
				}}
			>
				<div className="flex flex-col items-center gap-2">
					<Icon
						icon={isRefreshing ? "lucide:loader-2" : "lucide:arrow-down"}
						size={20}
						className={cn(
							"transition-all duration-200",
							isRefreshing && "animate-spin",
							shouldRefresh && "text-primary",
						)}
						style={{
							transform: `rotate(${pullProgress * 180}deg)`,
						}}
					/>
					<span className="text-xs text-muted-foreground">
						{isRefreshing ? "Refreshing..." : shouldRefresh ? "Release to refresh" : "Pull to refresh"}
					</span>
				</div>
			</div>

			{/* Content */}
			<div
				className="transition-transform duration-200"
				style={{
					transform: `translateY(${pullDistance}px)`,
				}}
			>
				{children}
			</div>
		</div>
	);
}
