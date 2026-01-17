import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/ui/dropdown-menu";

interface TableActionsProps {
	onView?: () => void;
	onUpdate?: () => void;
	onDelete?: () => void;
	onEdit?: () => void; // Alias for update
	viewLabel?: string;
	updateLabel?: string;
	deleteLabel?: string;
	showView?: boolean;
	showUpdate?: boolean;
	showDelete?: boolean;
	isDeleting?: boolean;
	className?: string;
}

export function TableActions({
	onView,
	onUpdate,
	onDelete,
	onEdit,
	viewLabel = "View Details",
	updateLabel = "Update",
	deleteLabel = "Delete",
	showView = true,
	showUpdate = true,
	showDelete = true,
	isDeleting = false,
	className = "",
}: TableActionsProps) {
	const handleUpdate = onUpdate || onEdit;
	
	// If only one action, show as icon button
	if (showView && !showUpdate && !showDelete && onView) {
		return (
			<Button
				variant="ghost"
				size="icon"
				onClick={onView}
				title={viewLabel}
				className={className}
			>
				<Icon icon="solar:eye-bold-duotone" size={16} />
			</Button>
		);
	}

	// If multiple actions, show as dropdown menu
	return (
		<div className={`flex items-center gap-1 ${className}`}>
			{showView && onView && (
				<Button
					variant="ghost"
					size="icon"
					onClick={onView}
					title={viewLabel}
				>
					<Icon icon="solar:eye-bold-duotone" size={16} />
				</Button>
			)}
			{showUpdate && handleUpdate && (
				<Button
					variant="ghost"
					size="icon"
					onClick={handleUpdate}
					title={updateLabel}
				>
					<Icon icon="solar:pen-bold-duotone" size={16} />
				</Button>
			)}
			{showDelete && onDelete && (
				<Button
					variant="ghost"
					size="icon"
					onClick={onDelete}
					title={deleteLabel}
					className="text-destructive hover:text-destructive"
					disabled={isDeleting}
				>
					<Icon 
						icon={isDeleting ? "solar:refresh-bold-duotone" : "solar:trash-bin-trash-bold-duotone"} 
						size={16}
						className={isDeleting ? "animate-spin" : ""}
					/>
				</Button>
			)}
		</div>
	);
}

// Alternative dropdown version
export function TableActionsDropdown({
	onView,
	onUpdate,
	onDelete,
	onEdit,
	viewLabel = "View Details",
	updateLabel = "Update",
	deleteLabel = "Delete",
	showView = true,
	showUpdate = true,
	showDelete = true,
	isDeleting = false,
	className = "",
}: TableActionsProps) {
	const handleUpdate = onUpdate || onEdit;

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button variant="ghost" size="icon" className={className}>
					<Icon icon="solar:menu-dots-bold-duotone" size={16} />
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-48">
				{showView && onView && (
					<DropdownMenuItem onClick={onView}>
						<Icon icon="solar:eye-bold-duotone" className="mr-2 h-4 w-4" />
						{viewLabel}
					</DropdownMenuItem>
				)}
				{showUpdate && handleUpdate && (
					<DropdownMenuItem onClick={handleUpdate}>
						<Icon icon="solar:pen-bold-duotone" className="mr-2 h-4 w-4" />
						{updateLabel}
					</DropdownMenuItem>
				)}
				{showDelete && onDelete && (
					<>
						<DropdownMenuSeparator />
						<DropdownMenuItem
							onClick={onDelete}
							className="text-destructive focus:text-destructive"
							disabled={isDeleting}
						>
							<Icon 
								icon={isDeleting ? "solar:refresh-bold-duotone" : "solar:trash-bin-trash-bold-duotone"} 
								className={`mr-2 h-4 w-4 ${isDeleting ? "animate-spin" : ""}`}
							/>
							{isDeleting ? "Deleting..." : deleteLabel}
						</DropdownMenuItem>
					</>
				)}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
