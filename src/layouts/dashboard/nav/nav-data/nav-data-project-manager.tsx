import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";

export const projectManagerNavData = [
	{
		name: "sys.nav.projectManager",
		items: [
			{
				title: "Dashboard",
				path: "/project-manager/dashboard",
				icon: <Icon icon="solar:widget-2-bold-duotone" size="24" />,
			},
		],
	},
	{
		name: "sys.nav.projects",
		items: [
			{
				title: "Opportunities",
				path: "/project-manager/opportunities",
				icon: <Icon icon="solar:target-bold-duotone" size="24" />,
			},
			{
				title: "Department Projects",
				path: "/project-manager/projects",
				icon: <Icon icon="solar:folder-open-bold-duotone" size="24" />,
				children: [
					{
						title: "All Projects",
						path: "/project-manager/projects",
						icon: <Icon icon="solar:folder-bold-duotone" size="20" />,
					},
					{
						title: "Active Projects",
						path: "/project-manager/projects/active",
						icon: <Icon icon="solar:play-circle-bold-duotone" size="20" />,
					},
					{
						title: "By Client",
						path: "/project-manager/projects/clients",
						icon: <Icon icon="solar:user-id-bold-duotone" size="20" />,
					},
					{
						title: "By Phase",
						path: "/project-manager/projects/phases",
						icon: <Icon icon="solar:layers-bold-duotone" size="20" />,
					},
				],
			},
			{
				title: "Project Planning",
				path: "/project-manager/planning",
				icon: <Icon icon="solar:calendar-mark-bold-duotone" size="24" />,
				children: [
					{
						title: "Work Breakdown",
						path: "/project-manager/planning/wbs",
						icon: <Icon icon="solar:diagram-bold-duotone" size="20" />,
					},
					{
						title: "Milestones",
						path: "/project-manager/planning/milestones",
						icon: <Icon icon="solar:flag-bold-duotone" size="20" />,
					},
					{
						title: "Timelines",
						path: "/project-manager/planning/timelines",
						icon: <Icon icon="solar:calendar-bold-duotone" size="20" />,
					},
					{
						title: "Gantt Chart",
						path: "/project-manager/planning/gantt",
						icon: <Icon icon="solar:chart-2-bold-duotone" size="20" />,
					},
				],
			},
			{
				title: "Implementation Projects",
				path: "/project-manager/implementation",
				icon: <Icon icon="solar:rocket-2-bold-duotone" size="24" />,
			},
		],
	},
	{
		name: "sys.nav.tasks",
		items: [
			{
				title: "Task Oversight",
				path: "/project-manager/tasks",
				icon: <Icon icon="solar:checklist-bold-duotone" size="24" />,
				children: [
					{
						title: "All Tasks",
						path: "/project-manager/tasks",
						icon: <Icon icon="solar:list-check-bold-duotone" size="20" />,
					},
					{
						title: "Task Progress",
						path: "/project-manager/tasks/progress",
						icon: <Icon icon="solar:chart-square-bold-duotone" size="20" />,
					},
					{
						title: "Overdue Tasks",
						path: "/project-manager/tasks/overdue",
						icon: <Icon icon="solar:clock-circle-bold-duotone" size="20" />,
					},
					{
						title: "Task Reassignment",
						path: "/project-manager/tasks/reassign",
						icon: <Icon icon="solar:user-id-bold-duotone" size="20" />,
					},
				],
			},
		],
	},
	{
		name: "sys.nav.deliverables",
		items: [
			{
				title: "Deliverables Management",
				path: "/project-manager/deliverables",
				icon: <Icon icon="solar:document-text-bold-duotone" size="24" />,
				children: [
					{
						title: "All Deliverables",
						path: "/project-manager/deliverables",
						icon: <Icon icon="solar:document-bold-duotone" size="20" />,
					},
					{
						title: "Reports",
						path: "/project-manager/deliverables/reports",
						icon: <Icon icon="solar:document-text-bold-duotone" size="20" />,
					},
					{
						title: "Drawings & Documents",
						path: "/project-manager/deliverables/documents",
						icon: <Icon icon="solar:file-bold-duotone" size="20" />,
					},
					{
						title: "Submission Status",
						path: "/project-manager/deliverables/status",
						icon: <Icon icon="solar:check-circle-bold-duotone" size="20" />,
					},
				],
			},
		],
	},
	{
		name: "sys.nav.reviews",
		items: [
			{
				title: "Reviews & Approvals",
				path: "/project-manager/reviews",
				icon: <Icon icon="solar:shield-check-bold-duotone" size="24" />,
				children: [
					{
						title: "Pending Reviews",
						path: "/project-manager/reviews",
						icon: <Icon icon="solar:clock-circle-bold-duotone" size="20" />,
					},
					{
						title: "Approve/Reject",
						path: "/project-manager/reviews/approve",
						icon: <Icon icon="solar:check-circle-bold-duotone" size="20" />,
					},
					{
						title: "Comments & Revisions",
						path: "/project-manager/reviews/comments",
						icon: <Icon icon="solar:chat-round-dots-bold-duotone" size="20" />,
					},
					{
						title: "Approval History",
						path: "/project-manager/reviews/history",
						icon: <Icon icon="solar:history-bold-duotone" size="20" />,
					},
				],
			},
		],
	},
	{
		name: "sys.nav.quality",
		items: [
			{
				title: "Quality & Compliance",
				path: "/project-manager/quality",
				icon: <Icon icon="solar:medal-ribbons-star-bold-duotone" size="24" />,
				children: [
					{
						title: "Quality Control",
						path: "/project-manager/quality",
						icon: <Icon icon="solar:shield-check-bold-duotone" size="20" />,
					},
					{
						title: "Compliance Check",
						path: "/project-manager/quality/compliance",
						icon: <Icon icon="solar:checklist-bold-duotone" size="20" />,
					},
					{
						title: "ESIA Standards",
						path: "/project-manager/quality/esia",
						icon: <Icon icon="solar:leaf-bold-duotone" size="20" />,
					},
					{
						title: "Non-Conformance",
						path: "/project-manager/quality/ncr",
						icon: <Icon icon="solar:danger-triangle-bold-duotone" size="20" />,
					},
				],
			},
		],
	},
	{
		name: "sys.nav.risks",
		items: [
			{
				title: "Risks & Issues",
				path: "/project-manager/risks",
				icon: <Icon icon="solar:danger-triangle-bold-duotone" size="24" />,
				children: [
					{
						title: "Risks Register",
						path: "/project-manager/risks",
						icon: <Icon icon="solar:shield-warning-bold-duotone" size="20" />,
					},
					{
						title: "Issue Reporting",
						path: "/project-manager/risks/issues",
						icon: <Icon icon="solar:document-text-bold-duotone" size="20" />,
					},
					{
						title: "Mitigation Actions",
						path: "/project-manager/risks/mitigation",
						icon: <Icon icon="solar:checklist-bold-duotone" size="20" />,
					},
					{
						title: "Escalation",
						path: "/project-manager/risks/escalation",
						icon: <Icon icon="solar:arrow-up-bold-duotone" size="20" />,
					},
				],
			},
		],
	},
	{
		name: "sys.nav.team",
		items: [
			{
				title: "Team & Resources",
				path: "/project-manager/team",
				icon: <Icon icon="solar:users-group-rounded-bold-duotone" size="24" />,
				children: [
					{
						title: "Team Overview",
						path: "/project-manager/team",
						icon: <Icon icon="solar:users-group-two-rounded-bold-duotone" size="20" />,
					},
					{
						title: "Resource Allocation",
						path: "/project-manager/team/allocation",
						icon: <Icon icon="solar:user-id-bold-duotone" size="20" />,
					},
					{
						title: "Workload Overview",
						path: "/project-manager/team/workload",
						icon: <Icon icon="solar:chart-2-bold-duotone" size="20" />,
					},
					{
						title: "Skill Matching",
						path: "/project-manager/team/skills",
						icon: <Icon icon="solar:diploma-verified-bold-duotone" size="20" />,
					},
				],
			},
		],
	},
	{
		name: "sys.nav.meetings",
		items: [
			{
				title: "Meetings & Actions",
				path: "/project-manager/meetings",
				icon: <Icon icon="solar:calendar-mark-bold-duotone" size="24" />,
				children: [
					{
						title: "Meeting Schedules",
						path: "/project-manager/meetings",
						icon: <Icon icon="solar:calendar-bold-duotone" size="20" />,
					},
					{
						title: "Minutes of Meetings",
						path: "/project-manager/meetings/minutes",
						icon: <Icon icon="solar:document-text-bold-duotone" size="20" />,
					},
					{
						title: "Action Items",
						path: "/project-manager/meetings/actions",
						icon: <Icon icon="solar:checklist-bold-duotone" size="20" />,
					},
					{
						title: "Responsibilities",
						path: "/project-manager/meetings/responsibilities",
						icon: <Icon icon="solar:user-id-bold-duotone" size="20" />,
					},
				],
			},
		],
	},
	{
		name: "sys.nav.reports",
		items: [
			{
				title: "Reports",
				path: "/project-manager/reports",
				icon: <Icon icon="solar:document-text-bold-duotone" size="24" />,
				children: [
					{
						title: "Performance Reports",
						path: "/project-manager/reports",
						icon: <Icon icon="solar:chart-square-bold-duotone" size="20" />,
					},
					{
						title: "Department Summary",
						path: "/project-manager/reports/department",
						icon: <Icon icon="solar:folder-open-bold-duotone" size="20" />,
					},
					{
						title: "Time, Cost, Quality",
						path: "/project-manager/reports/metrics",
						icon: <Icon icon="solar:chart-2-bold-duotone" size="20" />,
					},
					{
						title: "Export Reports",
						path: "/project-manager/reports/export",
						icon: <Icon icon="solar:download-bold-duotone" size="20" />,
					},
				],
			},
		],
	},
	{
		name: "sys.nav.communication",
		items: [
			{
				title: "sys.nav.collaboration.messenger",
				path: "/project-manager/collaboration/messenger",
				icon: <Icon icon="solar:chat-round-dots-bold-duotone" size="24" />,
				info: <Badge variant="default">New</Badge>,
			},
			{
				title: "sys.nav.collaboration.discussion",
				path: "/project-manager/collaboration/discussion",
				icon: <Icon icon="solar:chat-square-call-bold-duotone" size="24" />,
			},
			{
				title: "Notifications",
				path: "/project-manager/notifications",
				icon: <Icon icon="solar:bell-bing-bold-duotone" size="24" />,
				info: <Badge variant="warning">3</Badge>,
			},
		],
	},
	{
		name: "sys.nav.ai_super_agents",
		items: [
			{
				title: "AI Super Agents™️ Configuration",
				path: "/project-manager/ai-super-agents",
				icon: <Icon icon="solar:magic-stick-3-bold-duotone" size="24" />,
				children: [
					{
						title: "Configuration",
						path: "/project-manager/ai-super-agents",
						icon: <Icon icon="solar:settings-bold-duotone" size="20" />,
					},
					{
						title: "Invoice Checker",
						path: "/project-manager/ai-super-agents/invoice-checker",
						icon: <Icon icon="solar:document-check-bold-duotone" size="20" />,
					},
					{
						title: "Proposal Builder",
						path: "/project-manager/ai-super-agents/proposal-builder",
						icon: <Icon icon="solar:document-add-bold-duotone" size="20" />,
					},
					{
						title: "Contract Analyzer",
						path: "/project-manager/ai-super-agents/contract-analyzer",
						icon: <Icon icon="solar:document-text-bold-duotone" size="20" />,
					},
					{
						title: "Project Health Dashboard",
						path: "/project-manager/ai-super-agents/project-health",
						icon: <Icon icon="solar:chart-square-bold-duotone" size="20" />,
					},
				],
			},
			{
				title: "sys.nav.brain_ai_assistant",
				path: "/project-manager/brain-ai-assistant",
				icon: <Icon icon="solar:brain-bold-duotone" size="24" />,
			},
		],
	},
	{
		name: "sys.nav.settings",
		items: [
			{
				title: "Settings",
				path: "/project-manager/settings",
				icon: <Icon icon="solar:settings-bold-duotone" size="24" />,
			},
		],
	},
];

