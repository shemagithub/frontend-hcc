import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate, useLocation } from "react-router";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Input } from "@/ui/input";

// Mock data
const mockDeliverables = [
	{ id: 1, project: "WASAC Water Supply", type: "Design Report", category: "Report", status: "Pending Review", date: "2024-02-14", submittedBy: "Dr. Sarah Johnson", fileSize: "2.5 MB" },
	{ id: 2, project: "RWB Infrastructure", type: "ESIA Document", category: "Report", status: "Under Review", date: "2024-02-12", submittedBy: "Dr. Emily Davis", fileSize: "5.2 MB" },
	{ id: 3, project: "REMA Impact Study", type: "Feasibility Report", category: "Report", status: "Approved", date: "2024-02-10", submittedBy: "Eng. Michael Brown", fileSize: "3.8 MB" },
	{ id: 4, project: "WASAC Water Supply", type: "Technical Drawing - Site Plan", category: "Drawing", status: "Pending Review", date: "2024-02-15", submittedBy: "Eng. Maria Garcia", fileSize: "1.2 MB" },
	{ id: 5, project: "Water Treatment Plant", type: "Design Specifications", category: "Document", status: "Rejected", date: "2024-02-08", submittedBy: "Eng. David Wilson", fileSize: "4.1 MB" },
];

export default function DeliverablesPage() {
	const navigate = useNavigate();
	const location = useLocation();
	const [searchTerm, setSearchTerm] = useState("");
	const [activeTab, setActiveTab] = useState(() => {
		if (location.pathname.includes('/reports')) return 'reports';
		if (location.pathname.includes('/documents')) return 'documents';
		if (location.pathname.includes('/status')) return 'status';
		return 'all';
	});

	const filteredDeliverables = mockDeliverables.filter(d => {
		const matchesSearch = d.project.toLowerCase().includes(searchTerm.toLowerCase()) ||
			d.type.toLowerCase().includes(searchTerm.toLowerCase());
		
		if (activeTab === 'reports') return matchesSearch && d.category === "Report";
		if (activeTab === 'documents') return matchesSearch && (d.category === "Drawing" || d.category === "Document");
		return matchesSearch;
	});

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Deliverables Management</h1>
					<Text className="text-gray-600 mt-1">
						Manage reports, drawings, technical documents, and submission status
					</Text>
				</div>
				<Button onClick={() => navigate("/project-manager/dashboard")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			{/* Summary Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Deliverables</CardTitle>
						<Icon icon="solar:document-text-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">{mockDeliverables.length}</div>
						<Text variant="body2" className="text-muted-foreground">
							All deliverables
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Pending Review</CardTitle>
						<Icon icon="solar:clock-circle-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">
							{mockDeliverables.filter(d => d.status === "Pending Review" || d.status === "Under Review").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Awaiting review
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Approved</CardTitle>
						<Icon icon="solar:check-circle-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">
							{mockDeliverables.filter(d => d.status === "Approved").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Completed
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Rejected</CardTitle>
						<Icon icon="solar:close-circle-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">
							{mockDeliverables.filter(d => d.status === "Rejected").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Needs revision
						</Text>
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardHeader>
					<div className="flex items-center justify-between">
						<CardTitle>Deliverables</CardTitle>
						<Input
							placeholder="Search deliverables..."
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							className="w-64"
						/>
					</div>
				</CardHeader>
				<CardContent>
					<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
						<TabsList className="grid w-full grid-cols-4">
							<TabsTrigger value="all">All Deliverables</TabsTrigger>
							<TabsTrigger value="reports">Reports</TabsTrigger>
							<TabsTrigger value="documents">Drawings & Documents</TabsTrigger>
							<TabsTrigger value="status">Submission Status</TabsTrigger>
						</TabsList>

						<TabsContent value={activeTab} className="mt-4">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Project</TableHead>
										<TableHead>Type</TableHead>
										<TableHead>Category</TableHead>
										<TableHead>Submitted By</TableHead>
										<TableHead>Date</TableHead>
										<TableHead>File Size</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Actions</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{filteredDeliverables.map((deliverable) => (
										<TableRow key={deliverable.id}>
											<TableCell className="font-medium">{deliverable.project}</TableCell>
											<TableCell>{deliverable.type}</TableCell>
											<TableCell>
												<Badge variant="secondary">{deliverable.category}</Badge>
											</TableCell>
											<TableCell>{deliverable.submittedBy}</TableCell>
											<TableCell>{new Date(deliverable.date).toLocaleDateString()}</TableCell>
											<TableCell>{deliverable.fileSize}</TableCell>
											<TableCell>
												<Badge 
													variant={
														deliverable.status === "Approved" ? "default" :
														deliverable.status === "Rejected" ? "destructive" :
														"secondary"
													}
												>
													{deliverable.status}
												</Badge>
											</TableCell>
											<TableCell>
												<Button variant="ghost" size="sm">
													<Icon icon="solar:eye-bold-duotone" size={16} />
												</Button>
												<Button variant="ghost" size="sm">
													<Icon icon="solar:download-bold-duotone" size={16} />
												</Button>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</TabsContent>
					</Tabs>
				</CardContent>
			</Card>
		</div>
	);
}

