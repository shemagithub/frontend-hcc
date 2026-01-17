import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router";
import { Icon } from "@/components/icon";
import { Button } from "@/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Textarea } from "@/ui/textarea";
import { toast } from "sonner";
import roleService, { type Role } from "@/api/services/roleService";

interface EditRoleForm {
	name: string;
	description: string;
	status: "active" | "inactive";
	notes: string;
}

export default function EditRolePage() {
	const navigate = useNavigate();
	const { id } = useParams<{ id: string }>();
	const [formData, setFormData] = useState<EditRoleForm>({
		name: "",
		description: "",
		status: "active",
		notes: "",
	});

	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isLoading, setIsLoading] = useState(true);
	const [errors, setErrors] = useState<Partial<EditRoleForm>>({});
	const [isCheckingName, setIsCheckingName] = useState(false);

	// Load role data on component mount
	useEffect(() => {
		if (id) {
			loadRoleData();
		}
	}, [id]);

	const loadRoleData = async () => {
		if (!id) return;

		try {
			setIsLoading(true);
			const response = await roleService.getRoleById(parseInt(id));
			
			if (response.success && response.data) {
				const role = response.data;
				setFormData({
					name: role.name,
					description: role.description,
					status: role.status,
					notes: role.notes || "",
				});
			} else {
				toast.error("Failed to load role data");
				navigate("/teams/roles");
			}
		} catch (error) {
			console.error("Error loading role:", error);
			toast.error("Error loading role. Please try again.");
			navigate("/teams/roles");
		} finally {
			setIsLoading(false);
		}
	};


	const handleInputChange = (field: keyof EditRoleForm, value: string) => {
		setFormData((prev) => ({
			...prev,
			[field]: value,
		}));
		
		// Clear error when user starts typing
		if (errors[field]) {
			setErrors((prev) => ({
				...prev,
				[field]: undefined,
			}));
		}

		// Check role name availability in real-time (only if name changed)
		if (field === "name" && value.length >= 3 && value !== formData.name) {
			checkRoleNameAvailability(value);
		}
	};

	const checkRoleNameAvailability = async (name: string) => {
		if (!name || name.length < 3) return;

		setIsCheckingName(true);
		try {
			const response = await roleService.checkRoleName(name, id ? parseInt(id) : undefined);
			if (response.success && response.data?.exists) {
				setErrors((prev) => ({
					...prev,
					name: "Role name already exists",
				}));
			} else {
				// Clear the error if name is available
				setErrors((prev) => ({
					...prev,
					name: undefined,
				}));
			}
		} catch (error) {
			console.error("Error checking role name:", error);
			// Don't show error for name checking, just log it
		} finally {
			setIsCheckingName(false);
		}
	};

	const validateForm = (): boolean => {
		const newErrors: Partial<EditRoleForm> = {};

		if (!formData.name.trim()) {
			newErrors.name = "Role name is required";
		}

		if (!formData.description.trim()) {
			newErrors.description = "Description is required";
		}


		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		
		if (!validateForm()) {
			toast.error("Please fix the errors before submitting");
			return;
		}

		if (!id) {
			toast.error("Invalid role ID");
			return;
		}

		setIsSubmitting(true);
		setErrors({});

		try {
			// Prepare data for API
			const roleData = {
				name: formData.name,
				description: formData.description,
				status: formData.status,
				notes: formData.notes || undefined,
			};

			// Call the API
			const response = await roleService.updateRole(parseInt(id), roleData);
			
			if (response.success) {
				toast.success("Role updated successfully!");
				// Navigate back to roles list
				navigate("/teams/roles");
			} else {
				toast.error(response.message || "Failed to update role");
			}
		} catch (error: any) {
			console.error("Error updating role:", error);
			
			// Handle specific error cases
			if (error.message.includes("Role name already exists")) {
				setErrors({ name: "Role name already exists" });
				toast.error("Role name already exists. Please choose a different name.");
			} else {
				toast.error(error.message || "Error updating role. Please try again.");
			}
		} finally {
			setIsSubmitting(false);
		}
	};

	if (isLoading) {
		return (
			<div className="flex items-center justify-center min-h-[400px]">
				<div className="flex items-center space-x-2">
					<Icon icon="solar:loading-bold-duotone" className="h-6 w-6 animate-spin" />
					<span>Loading role data...</span>
				</div>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Edit Role</h1>
					<p className="text-muted-foreground">Update role information and settings</p>
				</div>
				<Button variant="outline" onClick={() => navigate("/teams/roles")}>
					<Icon icon="solar:arrow-left-bold-duotone" className="mr-2 h-4 w-4" />
					Back to Roles
				</Button>
			</div>

			{/* Edit Role Form */}
			<Card>
				<CardHeader>
					<CardTitle>Role Information</CardTitle>
					<CardDescription>
						Update the role details below. All fields marked with * are required.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<form onSubmit={handleSubmit} className="space-y-6">
						{/* Basic Information */}
						<div className="space-y-4">
							<h3 className="text-lg font-medium">Basic Information</h3>
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<div className="space-y-2">
									<Label htmlFor="name">
										Role Name <span className="text-destructive">*</span>
									</Label>
									<div className="relative">
										<Input
											id="name"
											value={formData.name}
											onChange={(e) => handleInputChange("name", e.target.value)}
											placeholder="Enter role name"
											required
											className={errors.name ? "border-destructive" : ""}
										/>
										{isCheckingName && (
											<div className="absolute right-3 top-1/2 transform -translate-y-1/2">
												<Icon icon="solar:loading-bold-duotone" className="h-4 w-4 animate-spin text-muted-foreground" />
											</div>
										)}
									</div>
									{errors.name && (
										<p className="text-sm text-destructive">{errors.name}</p>
									)}
								</div>
								<div className="space-y-2">
									<Label htmlFor="status">
										Role Status <span className="text-destructive">*</span>
									</Label>
									<Select value={formData.status} onValueChange={(value) => handleInputChange("status", value)}>
										<SelectTrigger>
											<SelectValue placeholder="Select status" />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="active">Active - Role is available for assignment</SelectItem>
											<SelectItem value="inactive">Inactive - Role is temporarily disabled</SelectItem>
										</SelectContent>
									</Select>
								</div>
							</div>
							<div className="space-y-2">
								<Label htmlFor="description">
									Description <span className="text-destructive">*</span>
								</Label>
								<Textarea
									id="description"
									value={formData.description}
									onChange={(e) => handleInputChange("description", e.target.value)}
									placeholder="Describe the role's purpose and responsibilities..."
									rows={3}
									required
									className={errors.description ? "border-destructive" : ""}
								/>
								{errors.description && (
									<p className="text-sm text-destructive">{errors.description}</p>
								)}
							</div>
						</div>

						{/* Additional Notes */}
						<div className="space-y-4">
							<h3 className="text-lg font-medium">Additional Information</h3>
							<div className="space-y-2">
								<Label htmlFor="notes">Notes</Label>
								<Textarea
									id="notes"
									value={formData.notes}
									onChange={(e) => handleInputChange("notes", e.target.value)}
									placeholder="Add any additional notes or special instructions..."
									rows={4}
								/>
							</div>
						</div>

						{/* Form Actions */}
						<div className="flex justify-end space-x-2 pt-6 border-t">
							<Button
								type="button"
								variant="outline"
								onClick={() => navigate("/teams/roles")}
								disabled={isSubmitting}
							>
								Cancel
							</Button>
							<Button type="submit" disabled={isSubmitting}>
								{isSubmitting ? (
									<>
										<Icon icon="solar:loading-bold-duotone" className="mr-2 h-4 w-4 animate-spin" />
										Updating...
									</>
								) : (
									<>
										<Icon icon="solar:check-circle-bold-duotone" className="mr-2 h-4 w-4" />
										Update Role
									</>
								)}
							</Button>
						</div>
					</form>
				</CardContent>
			</Card>
		</div>
	);
}