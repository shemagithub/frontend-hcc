import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";

export const financeProjectNavData = [
	{
		name: "sys.nav.financeproject",
		items: [
			{
				title: "Dashboard",
				path: "/finance-project/dashboard",
				icon: <Icon icon="solar:widget-2-bold-duotone" size="24" />,
			},
		],
	},
	{
		name: "sys.nav.projects",
		items: [
			{
				title: "Opportunities",
				path: "/finance-project/opportunities",
				icon: <Icon icon="solar:target-bold-duotone" size="24" />,
			},
			{
				title: "Assigned Projects",
				path: "/finance-project/projects",
				icon: <Icon icon="solar:folder-open-bold-duotone" size="24" />,
			},
		],
	},
	{
		name: "sys.nav.finance",
		items: [
			{
				title: "Project Budgets",
				path: "/finance-project/budgets",
				icon: <Icon icon="solar:dollar-bold-duotone" size="24" />,
			},
			{
				title: "Expenses",
				path: "/finance-project/expenses",
				icon: <Icon icon="solar:bill-list-bold-duotone" size="24" />,
			},
			{
				title: "Payments & Invoices",
				path: "/finance-project/payments",
				icon: <Icon icon="solar:card-bold-duotone" size="24" />,
			},
			{
				title: "Cost vs Progress",
				path: "/finance-project/cost-vs-progress",
				icon: <Icon icon="solar:chart-2-bold-duotone" size="24" />,
			},
		],
	},
	{
		name: "sys.nav.approvals",
		items: [
			{
				title: "Approvals",
				path: "/finance-project/approvals",
				icon: <Icon icon="solar:check-circle-bold-duotone" size="24" />,
			},
		],
	},
	{
		name: "sys.nav.reports",
		items: [
			{
				title: "Reports",
				path: "/finance-project/reports",
				icon: <Icon icon="solar:document-text-bold-duotone" size="24" />,
			},
		],
	},
	{
		name: "sys.nav.communication",
		items: [
			{
				title: "sys.nav.collaboration.messenger",
				path: "/finance-project/collaboration/messenger",
				icon: <Icon icon="solar:chat-round-dots-bold-duotone" size="24" />,
				info: <Badge variant="default">New</Badge>,
			},
			{
				title: "sys.nav.collaboration.discussion",
				path: "/finance-project/collaboration/discussion",
				icon: <Icon icon="solar:chat-square-call-bold-duotone" size="24" />,
			},
			{
				title: "Notifications",
				path: "/finance-project/notifications",
				icon: <Icon icon="solar:bell-bing-bold-duotone" size="24" />,
				info: <Badge variant="warning">3</Badge>,
			},
		],
	},
	{
		name: "sys.nav.settings",
		items: [
			{
				title: "Settings",
				path: "/finance-project/settings",
				icon: <Icon icon="solar:settings-bold-duotone" size="24" />,
			},
		],
	},
];

