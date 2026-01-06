import { useState } from "react";
import { useNavigate } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Progress } from "@/ui/progress";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { toast } from "sonner";

export default function BudgetProjectsPage() {
	const navigate = useNavigate();
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Project Budgets</h1>
					<Text className="text-gray-600 mt-1">
						Manage budgets for individual projects
					</Text>
				</div>
				<Button onClick={() => toast.info("Create Budget feature coming soon. For now, budgets are created through the project management system.")}>
					<Icon icon="solar:folder-add-bold-duotone" size={18} className="mr-2" />
					Create Project Budget
				</Button>
			</div>

			{/* Project Budget Stats */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Projects</CardTitle>
						<Icon icon="solar:folder-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">12</div>
						<Text variant="body2" className="text-green-600">
							Active projects
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Budget</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">$250,000</div>
						<Text variant="body2" className="text-green-600">
							Allocated
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Spent</CardTitle>
						<Icon icon="solar:chart-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">$89,210</div>
						<Text variant="body2" className="text-red-600">
							35.7% utilized
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Over Budget</CardTitle>
						<Icon icon="solar:exclamation-circle-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">2</div>
						<Text variant="body2" className="text-orange-600">
							Projects
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Project Budgets List */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:folder-bold-duotone" size={20} />
						Project Budgets
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[1, 2, 3, 4, 5].map((item) => {
							const budget = Math.random() * 50000 + 10000;
							const spent = Math.random() * budget;
							const progress = (spent / budget) * 100;
							const isOverBudget = progress > 100;
							
							return (
								<div key={item} className="flex items-center justify-between p-4 border rounded-lg">
									<div className="flex items-center gap-4">
										<div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
											<Icon icon="solar:folder-bold-duotone" size={20} className="text-blue-600" />
										</div>
										<div>
											<Text className="font-semibold">Project {item}</Text>
											<Text variant="body2" className="text-gray-500">
												Budget: ${budget.toFixed(0)} • Spent: ${spent.toFixed(0)}
											</Text>
											<div className="w-48 mt-2">
												<Progress value={Math.min(progress, 100)} className="h-2" />
											</div>
										</div>
									</div>
									<div className="flex items-center gap-4">
										<div className="text-right">
											<Text className={`font-semibold ${isOverBudget ? 'text-red-600' : 'text-green-600'}`}>
												${(budget - spent).toFixed(0)}
											</Text>
											<Text variant="body2" className="text-gray-500">
												{isOverBudget ? 'Over Budget' : 'Remaining'}
											</Text>
										</div>
										<Badge variant={isOverBudget ? "destructive" : progress > 80 ? "secondary" : "default"}>
											{progress.toFixed(1)}%
										</Badge>
										<Button 
											variant="outline" 
											size="sm"
											title="View Budget Details"
											onClick={() => toast.info("Budget details view coming soon. This will show detailed budget breakdown for the project.")}
										>
											<Icon icon="solar:eye-bold-duotone" size={16} />
										</Button>
									</div>
								</div>
							);
						})}
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
