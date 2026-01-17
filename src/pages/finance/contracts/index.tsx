import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { toast } from "sonner";
import contractService, { type Contract } from "@/api/services/contractService";

export default function ContractManagementPage() {
	const [contracts, setContracts] = useState<Contract[]>([]);
	const [isLoading, setIsLoading] = useState(false);

	useEffect(() => {
		void loadContracts();
	}, []);

	const loadContracts = async () => {
		try {
			setIsLoading(true);
			const data = await contractService.getContracts();
			setContracts(data);
		} catch (error: any) {
			console.error("Error loading contracts:", error);
			toast.error(error.message || "Failed to load contracts");
			setContracts([]);
		} finally {
			setIsLoading(false);
		}
	};

	const summary = useMemo(() => {
		const active = contracts.filter((c) => c.status === "active");
		const totalValue = active.reduce((sum, c) => sum + (c.totalValue || 0), 0);
		const dueSoon = active.filter((c) => {
			if (!c.endDate) return false;
			const end = new Date(c.endDate).getTime();
			const now = Date.now();
			const days = (end - now) / (1000 * 60 * 60 * 24);
			return days >= 0 && days <= 30;
		}).length;
		const renewals = active.filter((c) => c.renewalStatus === "upcoming").length;

		return {
			activeCount: active.length,
			totalValue,
			dueSoon,
			renewals,
		};
	}, [contracts]);

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Contract Management</h1>
					<Text className="text-gray-600 mt-1">
						View contracts and payment schedules
					</Text>
				</div>
				<Button>
					<Icon icon="solar:document-add-bold-duotone" size={18} className="mr-2" />
					New Contract
				</Button>
			</div>

			{/* Contract Summary */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Active Contracts</CardTitle>
						<Icon icon="solar:document-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">
							{isLoading ? "..." : summary.activeCount}
						</div>
						<Text variant="body2" className="text-green-600">
							In progress
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Value</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">
							{isLoading ? "..." : `$${summary.totalValue.toLocaleString()}`}
						</div>
						<Text variant="body2" className="text-green-600">
							Contract value
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Due Soon</CardTitle>
						<Icon icon="solar:clock-circle-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">
							{isLoading ? "..." : summary.dueSoon}
						</div>
						<Text variant="body2" className="text-orange-600">
							Next 30 days
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Renewals</CardTitle>
						<Icon icon="solar:refresh-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">
							{isLoading ? "..." : summary.renewals}
						</div>
						<Text variant="body2" className="text-purple-600">
							This quarter
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Contracts List */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:document-bold-duotone" size={20} />
						Active Contracts
					</CardTitle>
				</CardHeader>
					<CardContent>
						{isLoading ? (
							<div className="flex items-center justify-center py-8">
								<Icon
									icon="solar:loading-circle-bold-duotone"
									size={32}
									className="animate-spin text-primary"
								/>
								<Text className="ml-3">Loading contracts...</Text>
							</div>
						) : contracts.length === 0 ? (
							<div className="flex items-center justify-center py-8">
								<Text className="text-muted-foreground">No contracts found</Text>
							</div>
						) : (
							<div className="space-y-4">
								{contracts.map((contract) => {
									const end = new Date(contract.endDate).getTime();
									const now = Date.now();
									const daysLeft = Math.round(
										(end - now) / (1000 * 60 * 60 * 24),
									);
									const isDueSoon = daysLeft <= 30 && daysLeft >= 0;

									return (
										<div
											key={contract.id || contract.contract_id}
											className="flex items-center justify-between p-4 border rounded-lg"
										>
											<div className="flex items-center gap-4">
												<div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
													<Icon
														icon="solar:document-bold-duotone"
														size={20}
														className="text-blue-600"
													/>
												</div>
												<div>
													<Text className="font-semibold">
														{contract.title || contract.contract_id}
													</Text>
													<Text variant="body2" className="text-gray-500">
														Client: {contract.clientName}
													</Text>
													<Text variant="body2" className="text-gray-500">
														Value: ${contract.totalValue.toLocaleString()} •
														Duration:{" "}
														{`${new Date(
															contract.startDate,
														).toLocaleDateString()} - ${new Date(
															contract.endDate,
														).toLocaleDateString()}`}
													</Text>
												</div>
											</div>
											<div className="flex items-center gap-4">
												<div className="text-right">
													<Text
														className={`font-semibold ${
															isDueSoon
																? "text-orange-600"
																: "text-gray-900"
														}`}
													>
														{daysLeft >= 0
															? `${daysLeft} days left`
															: "Expired"}
													</Text>
													<Text variant="body2" className="text-gray-500">
														Status: {contract.status}
													</Text>
												</div>
												<Badge variant={isDueSoon ? "secondary" : "default"}>
													{isDueSoon ? "Due Soon" : "Active"}
												</Badge>
												<Button variant="outline" size="sm">
													<Icon icon="solar:eye-bold-duotone" size={16} />
												</Button>
											</div>
										</div>
									);
								})}
							</div>
						)}
				</CardContent>
			</Card>
		</div>
	);
}