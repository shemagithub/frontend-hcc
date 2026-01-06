import { useEffect } from "react";
import { useLocation } from "react-router";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/ui/collapsible";
import type { NavListProps } from "../types";
import { NavItem } from "./nav-item";
import { useNavContext } from "./nav-context";

export function NavList({ data, depth = 1 }: NavListProps) {
	const location = useLocation();
	const isActive = location.pathname.includes(data.path);
	const { openNavKey, setOpenNavKey } = useNavContext();
	
	// Create a unique key for this nav item
	const navKey = data.path || data.title;
	const open = openNavKey === navKey;
	const hasChild = data.children && data.children.length > 0;

	// Auto-open if this nav item is active and has children
	useEffect(() => {
		if (isActive && hasChild) {
			setOpenNavKey(navKey);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isActive, hasChild]);

	const handleClick = () => {
		if (hasChild) {
			// If clicking the same item, toggle it closed
			// Otherwise, close all others and open this one
			if (openNavKey === navKey) {
				setOpenNavKey(null);
			} else {
				setOpenNavKey(navKey);
			}
		}
	};

	if (data.hidden) {
		return null;
	}

	return (
		<Collapsible open={open} onOpenChange={(isOpen) => {
			if (isOpen) {
				setOpenNavKey(navKey);
			} else {
				setOpenNavKey(null);
			}
		}} data-nav-type="list">
			<CollapsibleTrigger className="w-full">
				<NavItem
					// data
					title={data.title}
					path={data.path}
					icon={data.icon}
					info={data.info}
					caption={data.caption}
					auth={data.auth}
					// state
					open={open}
					active={isActive}
					disabled={data.disabled}
					// options
					hasChild={hasChild}
					depth={depth}
					// event
					onClick={handleClick}
				/>
			</CollapsibleTrigger>
			{hasChild && (
				<CollapsibleContent>
					<div className="ml-4 sm:ml-6 mt-1 flex flex-col gap-1 border-l border-border/50 pl-3 sm:pl-4">
						{data.children?.map((child) => (
							<NavList key={child.title} data={child} depth={depth + 1} />
						))}
					</div>
				</CollapsibleContent>
			)}
		</Collapsible>
	);
}
