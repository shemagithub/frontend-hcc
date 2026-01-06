import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Text, Title } from "@/ui/typography";
import { useState } from "react";

// Mock data for help articles and FAQs
const helpArticles = [
	{
		id: "1",
		title: "Getting Started with HCC System",
		category: "Getting Started",
		description: "Learn the basics of using HCC System for project management",
		content:
			"Welcome to HCC System! This guide will help you get started with managing your projects, teams, and resources...",
		author: "Admin Team",
		lastUpdated: "2024-02-14",
		views: 1250,
		rating: 4.8,
		tags: ["basics", "tutorial", "getting-started"],
		featured: true,
	},
	{
		id: "2",
		title: "Creating and Managing Projects",
		category: "Projects",
		description: "Step-by-step guide to creating and managing projects in HCC System",
		content:
			"Projects are the core of HCC System. Learn how to create, organize, and manage your projects effectively...",
		author: "Product Team",
		lastUpdated: "2024-02-12",
		views: 890,
		rating: 4.6,
		tags: ["projects", "management", "workflow"],
		featured: false,
	},
	{
		id: "3",
		title: "Team Management and User Roles",
		category: "Teams",
		description: "Understanding user roles and managing team members",
		content:
			"Learn how to assign roles, manage permissions, and organize your team members for optimal collaboration...",
		author: "HR Team",
		lastUpdated: "2024-02-10",
		views: 650,
		rating: 4.7,
		tags: ["teams", "roles", "permissions"],
		featured: false,
	},
	{
		id: "4",
		title: "Transport and Fuel Tracking",
		category: "Transport",
		description: "Complete guide to vehicle and fuel management",
		content: "Track vehicles, monitor fuel consumption, and manage maintenance schedules with our transport module...",
		author: "Operations Team",
		lastUpdated: "2024-02-08",
		views: 420,
		rating: 4.5,
		tags: ["transport", "fuel", "vehicles"],
		featured: false,
	},
	{
		id: "5",
		title: "Financial Management and Budgeting",
		category: "Finance",
		description: "Managing budgets, expenses, and financial reports",
		content: "Learn how to set up budgets, track expenses, and generate financial reports for your projects...",
		author: "Finance Team",
		lastUpdated: "2024-02-06",
		views: 780,
		rating: 4.9,
		tags: ["finance", "budget", "expenses"],
		featured: true,
	},
	{
		id: "6",
		title: "Generating Reports and Analytics",
		category: "Reports",
		description: "Creating and customizing reports for better insights",
		content: "Discover how to generate comprehensive reports and analytics to track your project performance...",
		author: "Analytics Team",
		lastUpdated: "2024-02-04",
		views: 560,
		rating: 4.4,
		tags: ["reports", "analytics", "insights"],
		featured: false,
	},
];

const faqData = [
	{
		id: "1",
		question: "How do I create a new project?",
		answer:
			"To create a new project, navigate to the Projects section and click 'Create Project'. Fill in the project details including name, description, start date, and budget. You can also assign team members and set milestones during creation.",
		category: "Projects",
		helpful: 45,
		notHelpful: 2,
	},
	{
		id: "2",
		question: "Can I customize user roles and permissions?",
		answer:
			"Yes, you can create custom roles and assign specific permissions to each role. Go to Settings > User Roles & Permissions to manage roles and their associated permissions.",
		category: "Teams",
		helpful: 38,
		notHelpful: 1,
	},
	{
		id: "3",
		question: "How do I track fuel consumption for vehicles?",
		answer:
			"Use the Transport module to log fuel consumption. You can record fuel purchases, track consumption per trip, and generate fuel reports. The system will automatically calculate costs and efficiency metrics.",
		category: "Transport",
		helpful: 52,
		notHelpful: 3,
	},
	{
		id: "4",
		question: "What integrations are available?",
		answer:
			"HCC System supports integrations with QuickBooks, SAP, BambooHR, Slack, Google Drive, and many other popular business tools. Check the Integrations section for a complete list.",
		category: "Integrations",
		helpful: 29,
		notHelpful: 1,
	},
	{
		id: "5",
		question: "How do I export reports to PDF or Excel?",
		answer:
			"In the Reports section, select the report you want to export and click the export button. Choose your preferred format (PDF, Excel, or CSV) and the report will be generated for download.",
		category: "Reports",
		helpful: 41,
		notHelpful: 2,
	},
	{
		id: "6",
		question: "Can I set up automated notifications?",
		answer:
			"Yes, you can configure automated notifications for various events like project milestones, budget alerts, and task assignments. Go to Settings > Notifications to set up your preferences.",
		category: "Settings",
		helpful: 33,
		notHelpful: 1,
	},
];

const videoTutorials = [
	{
		id: "1",
		title: "HCC System Overview - 5 Minute Tour",
		duration: "5:30",
		views: 2500,
		thumbnail: "/thumbnails/overview.jpg",
		description: "Quick overview of HCC System features and navigation",
		category: "Getting Started",
	},
	{
		id: "2",
		title: "Creating Your First Project",
		duration: "8:45",
		views: 1800,
		thumbnail: "/thumbnails/first-project.jpg",
		description: "Step-by-step tutorial on creating and setting up your first project",
		category: "Projects",
	},
	{
		id: "3",
		title: "Team Management Best Practices",
		duration: "12:20",
		views: 1200,
		thumbnail: "/thumbnails/team-management.jpg",
		description: "Learn how to effectively manage teams and assign roles",
		category: "Teams",
	},
	{
		id: "4",
		title: "Financial Reporting and Budgeting",
		duration: "15:10",
		views: 950,
		thumbnail: "/thumbnails/financial-reporting.jpg",
		description: "Comprehensive guide to financial management and reporting",
		category: "Finance",
	},
];

const categories = [
	"All Categories",
	"Getting Started",
	"Projects",
	"Teams",
	"Transport",
	"Finance",
	"Reports",
	"Settings",
	"Integrations",
];
const sortOptions = ["Most Popular", "Most Recent", "Highest Rated", "Most Viewed"];

export default function HelpFAQ() {
	const [activeTab, setActiveTab] = useState("articles");
	const [searchTerm, setSearchTerm] = useState("");
	const [categoryFilter, setCategoryFilter] = useState("All Categories");
	const [sortBy, setSortBy] = useState("Most Popular");
	const [showArticle, setShowArticle] = useState<string | null>(null);
	const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);

	// Filter and sort articles
	const filteredArticles = helpArticles
		.filter((article) => {
			const matchesSearch =
				article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
				article.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
				article.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()));

			const matchesCategory = categoryFilter === "All Categories" || article.category === categoryFilter;

			return matchesSearch && matchesCategory;
		})
		.sort((a, b) => {
			switch (sortBy) {
				case "Most Popular":
					return b.views - a.views;
				case "Most Recent":
					return new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime();
				case "Highest Rated":
					return b.rating - a.rating;
				case "Most Viewed":
					return b.views - a.views;
				default:
					return 0;
			}
		});

	// Filter FAQs
	const filteredFAQs = faqData.filter((faq) => {
		const matchesSearch =
			faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
			faq.answer.toLowerCase().includes(searchTerm.toLowerCase());

		const matchesCategory = categoryFilter === "All Categories" || faq.category === categoryFilter;

		return matchesSearch && matchesCategory;
	});

	const getCategoryIcon = (category: string) => {
		switch (category) {
			case "Getting Started":
				return "solar:rocket-bold-duotone";
			case "Projects":
				return "solar:folder-bold-duotone";
			case "Teams":
				return "solar:users-group-rounded-bold-duotone";
			case "Transport":
				return "solar:truck-bold-duotone";
			case "Finance":
				return "solar:dollar-bold-duotone";
			case "Reports":
				return "solar:chart-bold-duotone";
			case "Settings":
				return "solar:settings-bold-duotone";
			case "Integrations":
				return "solar:link-bold-duotone";
			default:
				return "solar:document-bold-duotone";
		}
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<Title as="h1" className="text-3xl font-bold">
						Help & FAQ
					</Title>
					<Text className="text-muted-foreground">
						Find answers, tutorials, and guides to help you get the most out of HCC System
					</Text>
				</div>
				<div className="flex items-center gap-2">
					<Button variant="outline" className="flex items-center gap-2">
						<Icon icon="solar:chat-round-bold-duotone" size={20} />
						Contact Support
					</Button>
					<Button className="flex items-center gap-2">
						<Icon icon="solar:bookmark-bold-duotone" size={20} />
						Bookmark
					</Button>
				</div>
			</div>

			{/* Tabs */}
			<div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
				<Button
					variant={activeTab === "articles" ? "default" : "ghost"}
					onClick={() => setActiveTab("articles")}
					className="flex items-center gap-2"
				>
					<Icon icon="solar:document-text-bold-duotone" size={16} />
					Articles ({filteredArticles.length})
				</Button>
				<Button
					variant={activeTab === "faq" ? "default" : "ghost"}
					onClick={() => setActiveTab("faq")}
					className="flex items-center gap-2"
				>
					<Icon icon="solar:question-circle-bold-duotone" size={16} />
					FAQ ({filteredFAQs.length})
				</Button>
				<Button
					variant={activeTab === "videos" ? "default" : "ghost"}
					onClick={() => setActiveTab("videos")}
					className="flex items-center gap-2"
				>
					<Icon icon="solar:play-circle-bold-duotone" size={16} />
					Video Tutorials ({videoTutorials.length})
				</Button>
			</div>

			{/* Search and Filters */}
			<Card>
				<CardContent className="p-4">
					<div className="flex flex-col md:flex-row gap-4">
						<div className="flex-1">
							<Input
								placeholder="Search articles, FAQs, or tutorials..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="w-full"
							/>
						</div>
						<Select value={categoryFilter} onValueChange={setCategoryFilter}>
							<SelectTrigger className="w-full md:w-48">
								<SelectValue placeholder="Category" />
							</SelectTrigger>
							<SelectContent>
								{categories.map((category) => (
									<SelectItem key={category} value={category}>
										{category}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={sortBy} onValueChange={setSortBy}>
							<SelectTrigger className="w-full md:w-40">
								<SelectValue placeholder="Sort by" />
							</SelectTrigger>
							<SelectContent>
								{sortOptions.map((option) => (
									<SelectItem key={option} value={option}>
										{option}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</CardContent>
			</Card>

			{/* Articles Tab */}
			{activeTab === "articles" && (
				<div className="space-y-4">
					{/* Featured Articles */}
					{filteredArticles.filter((article) => article.featured).length > 0 && (
						<div>
							<Text className="text-xl font-semibold mb-4">Featured Articles</Text>
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								{filteredArticles
									.filter((article) => article.featured)
									.map((article) => (
										<Card
											key={article.id}
											className="hover:shadow-md transition-shadow cursor-pointer"
											onClick={() => setShowArticle(article.id)}
										>
											<CardHeader>
												<CardTitle className="flex items-center gap-2">
													<Icon icon={getCategoryIcon(article.category)} size={20} />
													{article.title}
												</CardTitle>
											</CardHeader>
											<CardContent>
												<Text className="text-muted-foreground mb-3">{article.description}</Text>
												<div className="flex items-center justify-between">
													<div className="flex items-center gap-4 text-sm text-muted-foreground">
														<span>{article.views} views</span>
														<span>⭐ {article.rating}</span>
														<span>{article.lastUpdated}</span>
													</div>
													<Badge className="bg-blue-100 text-blue-800">Featured</Badge>
												</div>
											</CardContent>
										</Card>
									))}
							</div>
						</div>
					)}

					{/* All Articles */}
					<div>
						<Text className="text-xl font-semibold mb-4">All Articles</Text>
						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
							{filteredArticles.map((article) => (
								<Card
									key={article.id}
									className="hover:shadow-md transition-shadow cursor-pointer"
									onClick={() => setShowArticle(article.id)}
								>
									<CardHeader>
										<CardTitle className="flex items-center gap-2 text-lg">
											<Icon icon={getCategoryIcon(article.category)} size={16} />
											{article.title}
										</CardTitle>
									</CardHeader>
									<CardContent>
										<Text className="text-muted-foreground mb-3 text-sm">{article.description}</Text>
										<div className="flex items-center justify-between">
											<div className="flex items-center gap-2 text-xs text-muted-foreground">
												<span>{article.views} views</span>
												<span>⭐ {article.rating}</span>
											</div>
											<Badge className="bg-gray-100 text-gray-800 text-xs">{article.category}</Badge>
										</div>
									</CardContent>
								</Card>
							))}
						</div>
					</div>
				</div>
			)}

			{/* FAQ Tab */}
			{activeTab === "faq" && (
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:question-circle-bold-duotone" size={20} />
							Frequently Asked Questions ({filteredFAQs.length})
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							{filteredFAQs.map((faq) => (
								<div key={faq.id} className="border rounded-lg">
									<button
										className="w-full p-4 text-left flex items-center justify-between hover:bg-gray-50"
										onClick={() => setExpandedFAQ(expandedFAQ === faq.id ? null : faq.id)}
									>
										<div className="flex items-center gap-3">
											<Icon icon={getCategoryIcon(faq.category)} size={20} />
											<Text className="font-semibold">{faq.question}</Text>
										</div>
										<Icon
											icon={
												expandedFAQ === faq.id ? "solar:alt-arrow-up-bold-duotone" : "solar:alt-arrow-down-bold-duotone"
											}
											size={20}
										/>
									</button>
									{expandedFAQ === faq.id && (
										<div className="px-4 pb-4">
											<Text className="text-muted-foreground mb-3">{faq.answer}</Text>
											<div className="flex items-center gap-4 text-sm text-muted-foreground">
												<span>Was this helpful?</span>
												<Button variant="ghost" size="sm" className="text-green-600">
													<Icon icon="solar:like-bold-duotone" size={16} className="mr-1" />
													Yes ({faq.helpful})
												</Button>
												<Button variant="ghost" size="sm" className="text-red-600">
													<Icon icon="solar:dislike-bold-duotone" size={16} className="mr-1" />
													No ({faq.notHelpful})
												</Button>
											</div>
										</div>
									)}
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			)}

			{/* Video Tutorials Tab */}
			{activeTab === "videos" && (
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:play-circle-bold-duotone" size={20} />
							Video Tutorials ({videoTutorials.length})
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
							{videoTutorials.map((video) => (
								<Card key={video.id} className="hover:shadow-md transition-shadow cursor-pointer">
									<div className="relative">
										<div className="w-full h-48 bg-gray-200 rounded-t-lg flex items-center justify-center">
											<Icon icon="solar:play-circle-bold-duotone" size={48} className="text-gray-400" />
										</div>
										<div className="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white px-2 py-1 rounded text-sm">
											{video.duration}
										</div>
									</div>
									<CardContent className="p-4">
										<Text className="font-semibold mb-2">{video.title}</Text>
										<Text className="text-muted-foreground text-sm mb-3">{video.description}</Text>
										<div className="flex items-center justify-between">
											<div className="flex items-center gap-2 text-xs text-muted-foreground">
												<Icon icon="solar:eye-bold-duotone" size={14} />
												<span>{video.views} views</span>
											</div>
											<Badge className="bg-gray-100 text-gray-800 text-xs">{video.category}</Badge>
										</div>
									</CardContent>
								</Card>
							))}
						</div>
					</CardContent>
				</Card>
			)}

			{/* Article Detail Modal */}
			{showArticle && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								{helpArticles.find((a) => a.id === showArticle)?.title}
								<Button variant="ghost" size="sm" onClick={() => setShowArticle(null)}>
									<Icon icon="solar:close-circle-bold-duotone" size={20} />
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							{(() => {
								const article = helpArticles.find((a) => a.id === showArticle);
								if (!article) return null;

								return (
									<div className="space-y-4">
										<div className="flex items-center gap-4 text-sm text-muted-foreground">
											<span>By {article.author}</span>
											<span>•</span>
											<span>Updated {article.lastUpdated}</span>
											<span>•</span>
											<span>{article.views} views</span>
											<span>•</span>
											<span>⭐ {article.rating}</span>
										</div>
										<Text className="text-muted-foreground">{article.description}</Text>
										<div className="prose max-w-none">
											<Text>{article.content}</Text>
										</div>
										<div className="flex flex-wrap gap-2">
											{article.tags.map((tag, index) => (
												<Badge key={index} className="bg-blue-100 text-blue-800">
													{tag}
												</Badge>
											))}
										</div>
										<div className="flex justify-end gap-2">
											<Button variant="outline" onClick={() => setShowArticle(null)}>
												Close
											</Button>
											<Button>
												<Icon icon="solar:bookmark-bold-duotone" size={16} className="mr-2" />
												Bookmark
											</Button>
										</div>
									</div>
								);
							})()}
						</CardContent>
					</Card>
				</div>
			)}
		</div>
	);
}
