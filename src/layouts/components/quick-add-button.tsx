import { Icon } from "@/components/icon";
import { Button } from "@/ui/button";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandSeparator } from "@/ui/command";
import { ScrollArea } from "@/ui/scroll-area";
import { Text } from "@/ui/typography";
import { useState } from "react";
import { useBoolean } from "react-use";
import { useNavigate } from "react-router";

const quickAddItems = [
	{
		id: "project",
		title: "New Project",
		description: "Create a new project",
		icon: "solar:folder-plus-bold-duotone",
		path: "/projects/create",
		category: "Projects",
	},
	{
		id: "task",
		title: "New Task",
		description: "Add a new task",
		icon: "solar:checklist-bold-duotone",
		path: "/projects/tasks",
		category: "Projects",
	},
	{
		id: "expense",
		title: "New Expense",
		description: "Record an expense",
		icon: "solar:receipt-bold-duotone",
		path: "/finance/expenses",
		category: "Finance",
	},
	{
		id: "trip",
		title: "New Trip",
		description: "Log a vehicle trip",
		icon: "solar:truck-plus-bold-duotone",
		path: "/transport/trips",
		category: "Transport",
	},
	{
		id: "fuel",
		title: "Fuel Log",
		description: "Record fuel consumption",
		icon: "solar:fuel-bold-duotone",
		path: "/transport/fuel",
		category: "Transport",
	},
	{
		id: "user",
		title: "Add User",
		description: "Invite team member",
		icon: "solar:user-plus-bold-duotone",
		path: "/teams/members",
		category: "Teams",
	},
	{
		id: "vehicle",
		title: "Add Vehicle",
		description: "Register new vehicle",
		icon: "solar:car-plus-bold-duotone",
		path: "/transport/vehicles",
		category: "Transport",
	},
	{
		id: "invoice",
		title: "New Invoice",
		description: "Create invoice",
		icon: "solar:document-text-bold-duotone",
		path: "/finance/invoices",
		category: "Finance",
	},
];

export default function QuickAddButton() {
	const [open, setOpen] = useBoolean(false);
	const [searchQuery, setSearchQuery] = useState("");
	const navigate = useNavigate();

	const filteredItems = quickAddItems.filter(
		(item) =>
			item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
			item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
			item.category.toLowerCase().includes(searchQuery.toLowerCase()),
	);

	const groupedItems = filteredItems.reduce(
		(acc, item) => {
			if (!acc[item.category]) {
				acc[item.category] = [];
			}
			acc[item.category].push(item);
			return acc;
		},
		{} as Record<string, typeof quickAddItems>,
	);

	const handleSelect = (path: string) => {
		navigate(path);
		setOpen(false);
	};

	return (
		<>
			<Button
				variant="default"
				size="sm"
				onClick={() => setOpen(true)}
				className="bg-primary hover:bg-primary/90 text-white"
			>
				<Icon icon="solar:add-circle-bold-duotone" size={16} className="mr-2" />
				Quick Add
			</Button>

			<CommandDialog open={open} onOpenChange={setOpen}>
				<CommandInput placeholder="What would you like to add?" value={searchQuery} onValueChange={setSearchQuery} />
				<ScrollArea className="h-[400px]">
					<CommandEmpty>No items found.</CommandEmpty>
					{Object.entries(groupedItems).map(([category, items]) => (
						<CommandGroup key={category} heading={category}>
							{items.map((item) => (
								<CommandItem
									key={item.id}
									onSelect={() => handleSelect(item.path)}
									className="flex items-center gap-3 p-3"
								>
									<Icon icon={item.icon} size={20} className="text-primary" />
									<div className="flex flex-col">
										<Text className="font-medium">{item.title}</Text>
										<Text variant="body2" className="text-muted-foreground">
											{item.description}
										</Text>
									</div>
								</CommandItem>
							))}
						</CommandGroup>
					))}
				</ScrollArea>
				<CommandSeparator />
				<div className="flex items-center justify-between p-2 text-sm text-muted-foreground">
					<Text variant="caption">Press Enter to select</Text>
					<Text variant="caption">ESC to close</Text>
				</div>
			</CommandDialog>
		</>
	);
}
