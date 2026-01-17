import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Textarea } from "@/ui/textarea";
import { toast } from "sonner";
import fieldReportService, { type CreateFieldReportRequest } from "@/api/services/fieldReportService";
import projectService, { type Project } from "@/api/services/projectService";

export default function EmployeeCreateFieldReportPage() {
	const navigate = useNavigate();
	const [formData, setFormData] = useState<CreateFieldReportRequest>({
		projectId: 0,
		siteLocation: "",
		reportDate: new Date().toISOString().split('T')[0],
		reportTime: "",
		weatherConditions: "",
		siteConditions: "",
		workPerformed: "",
		observations: "",
		issuesEncountered: "",
		gpsCoordinates: "",
		safetyIncidents: "",
		recommendations: "",
		status: "submitted",
		notes: "",
	});
	const [projects, setProjects] = useState<Project[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [isLoadingProjects, setIsLoadingProjects] = useState(false);
	const [isGettingLocation, setIsGettingLocation] = useState(false);
	const [locationError, setLocationError] = useState<string | null>(null);

	useEffect(() => {
		loadProjects();
	}, []);

	const loadProjects = async () => {
		try {
			setIsLoadingProjects(true);
			const response = await projectService.getProjects({ limit: 100 });
			if (response.success && response.data) {
				setProjects(Array.isArray(response.data) ? response.data : []);
			} else {
				setProjects([]);
			}
		} catch (error: any) {
			console.error("Error loading projects:", error);
			setProjects([]);
		} finally {
			setIsLoadingProjects(false);
		}
	};

	const getCurrentLocation = () => {
		if (!navigator.geolocation) {
			setLocationError("Geolocation is not supported by your browser");
			toast.error("Geolocation is not supported by your browser");
			return;
		}

		setIsGettingLocation(true);
		setLocationError(null);

		navigator.geolocation.getCurrentPosition(
			(position) => {
				const latitude = position.coords.latitude;
				const longitude = position.coords.longitude;
				const coordinates = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
				
				setFormData({ ...formData, gpsCoordinates: coordinates });
				setIsGettingLocation(false);
				toast.success("Location detected successfully!");
			},
			(error) => {
				setIsGettingLocation(false);
				let errorMessage = "Failed to get your location";
				
				switch (error.code) {
					case error.PERMISSION_DENIED:
						errorMessage = "Location access denied. Please enable location permissions in your browser settings.";
						break;
					case error.POSITION_UNAVAILABLE:
						errorMessage = "Location information is unavailable.";
						break;
					case error.TIMEOUT:
						errorMessage = "Location request timed out. Please try again.";
						break;
					default:
						errorMessage = "An unknown error occurred while getting your location.";
						break;
				}
				
				setLocationError(errorMessage);
				toast.error(errorMessage);
			},
			{
				enableHighAccuracy: true,
				timeout: 10000,
				maximumAge: 0
			}
		);
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		try {
			setIsLoading(true);
			
			// Validate required fields
			if (!formData.projectId || formData.projectId <= 0) {
				toast.error("Please select a project");
				setIsLoading(false);
				return;
			}

			if (!formData.siteLocation || !formData.siteLocation.trim()) {
				toast.error("Site location is required");
				setIsLoading(false);
				return;
			}

			if (!formData.workPerformed || !formData.workPerformed.trim()) {
				toast.error("Work performed is required");
				setIsLoading(false);
				return;
			}

			if (!formData.reportDate) {
				toast.error("Report date is required");
				setIsLoading(false);
				return;
			}

			// Prepare report data - ensure all fields are properly formatted
			const reportData: CreateFieldReportRequest = {
				projectId: formData.projectId,
				siteLocation: formData.siteLocation.trim(),
				reportDate: formData.reportDate,
				reportTime: formData.reportTime && formData.reportTime.trim() ? formData.reportTime.trim() : undefined,
				weatherConditions: formData.weatherConditions && formData.weatherConditions.trim() ? formData.weatherConditions.trim() : undefined,
				siteConditions: formData.siteConditions && formData.siteConditions.trim() ? formData.siteConditions.trim() : undefined,
				workPerformed: formData.workPerformed.trim(),
				observations: formData.observations && formData.observations.trim() ? formData.observations.trim() : undefined,
				issuesEncountered: formData.issuesEncountered && formData.issuesEncountered.trim() ? formData.issuesEncountered.trim() : undefined,
				gpsCoordinates: formData.gpsCoordinates && formData.gpsCoordinates.trim() ? formData.gpsCoordinates.trim() : undefined,
				safetyIncidents: formData.safetyIncidents && formData.safetyIncidents.trim() ? formData.safetyIncidents.trim() : undefined,
				recommendations: formData.recommendations && formData.recommendations.trim() ? formData.recommendations.trim() : undefined,
				notes: formData.notes && formData.notes.trim() ? formData.notes.trim() : undefined,
				status: formData.status || "submitted",
			};

			console.log("Submitting field report with data:", reportData);

			const response = await fieldReportService.createFieldReport(reportData);
			
			if (response.success) {
				toast.success("Field report submitted successfully!");
				// Reset form
				setFormData({
					projectId: 0,
					siteLocation: "",
					reportDate: new Date().toISOString().split('T')[0],
					reportTime: "",
					weatherConditions: "",
					siteConditions: "",
					workPerformed: "",
					observations: "",
					issuesEncountered: "",
					gpsCoordinates: "",
					safetyIncidents: "",
					recommendations: "",
					status: "submitted",
					notes: "",
				});
				navigate("/employee/field-reports");
			} else {
				toast.error(response.message || "Failed to submit field report");
			}
		} catch (error: any) {
			console.error("Error submitting field report:", error);
			toast.error(error.message || "Failed to submit field report. Please try again.");
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Create Field Report</h1>
					<Text className="text-gray-600 mt-1">Submit a new field or site report</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/employee/field-reports")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Reports
				</Button>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Field Report Form</CardTitle>
				</CardHeader>
				<CardContent>
					<form onSubmit={handleSubmit} className="space-y-6">
						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="project">Project *</Label>
								<Select
									value={formData.projectId > 0 ? formData.projectId.toString() : "none"}
									onValueChange={(value) => setFormData({ ...formData, projectId: value !== "none" ? parseInt(value) : 0 })}
									disabled={isLoadingProjects}
								>
									<SelectTrigger id="project">
										<SelectValue placeholder="Select project" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="none">No Project</SelectItem>
										{projects.map((project) => (
											<SelectItem key={project.id || project.dbId} value={(project.dbId || project.id)?.toString() || "none"}>
												{project.name}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
							<div className="space-y-2">
								<Label htmlFor="reportDate">Report Date *</Label>
								<Input
									id="reportDate"
									type="date"
									value={formData.reportDate}
									onChange={(e) => setFormData({ ...formData, reportDate: e.target.value })}
									required
								/>
							</div>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="siteLocation">Site Location *</Label>
								<Input
									id="siteLocation"
									value={formData.siteLocation}
									onChange={(e) => setFormData({ ...formData, siteLocation: e.target.value })}
									placeholder="Enter site location"
									required
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="reportTime">Report Time</Label>
								<Input
									id="reportTime"
									type="time"
									value={formData.reportTime}
									onChange={(e) => setFormData({ ...formData, reportTime: e.target.value })}
								/>
							</div>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="weatherConditions">Weather Conditions</Label>
								<Input
									id="weatherConditions"
									value={formData.weatherConditions}
									onChange={(e) => setFormData({ ...formData, weatherConditions: e.target.value })}
									placeholder="e.g., Sunny, Rainy, Cloudy"
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="gpsCoordinates">GPS Coordinates</Label>
								<div className="flex gap-2">
									<Input
										id="gpsCoordinates"
										value={formData.gpsCoordinates}
										onChange={(e) => setFormData({ ...formData, gpsCoordinates: e.target.value })}
										placeholder="e.g., -1.9441, 30.0619"
										className="flex-1"
									/>
									<Button
										type="button"
										variant="outline"
										onClick={getCurrentLocation}
										disabled={isGettingLocation}
										title="Get current location"
									>
										{isGettingLocation ? (
											<Icon icon="solar:loading-bold-duotone" className="h-4 w-4 animate-spin" />
										) : (
											<Icon icon="solar:map-point-bold-duotone" className="h-4 w-4" />
										)}
									</Button>
								</div>
								{locationError && (
									<Text className="text-sm text-destructive mt-1">{locationError}</Text>
								)}
								<Text className="text-xs text-muted-foreground mt-1">
									Click the location icon to automatically detect your current GPS coordinates
								</Text>
							</div>
						</div>

						<div className="space-y-2">
							<Label htmlFor="siteConditions">Site Conditions</Label>
							<Textarea
								id="siteConditions"
								value={formData.siteConditions}
								onChange={(e) => setFormData({ ...formData, siteConditions: e.target.value })}
								placeholder="Describe the site conditions"
								rows={3}
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="workPerformed">Work Performed *</Label>
							<Textarea
								id="workPerformed"
								value={formData.workPerformed}
								onChange={(e) => setFormData({ ...formData, workPerformed: e.target.value })}
								placeholder="Describe the activities performed"
								rows={5}
								required
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="observations">Observations</Label>
							<Textarea
								id="observations"
								value={formData.observations}
								onChange={(e) => setFormData({ ...formData, observations: e.target.value })}
								placeholder="Enter observations"
								rows={5}
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="issuesEncountered">Issues Encountered</Label>
							<Textarea
								id="issuesEncountered"
								value={formData.issuesEncountered}
								onChange={(e) => setFormData({ ...formData, issuesEncountered: e.target.value })}
								placeholder="Describe any issues encountered"
								rows={4}
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="safetyIncidents">Safety Incidents</Label>
							<Textarea
								id="safetyIncidents"
								value={formData.safetyIncidents}
								onChange={(e) => setFormData({ ...formData, safetyIncidents: e.target.value })}
								placeholder="Describe any safety incidents"
								rows={3}
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="recommendations">Recommendations</Label>
							<Textarea
								id="recommendations"
								value={formData.recommendations}
								onChange={(e) => setFormData({ ...formData, recommendations: e.target.value })}
								placeholder="Enter recommendations"
								rows={4}
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="notes">Additional Notes</Label>
							<Textarea
								id="notes"
								value={formData.notes}
								onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
								placeholder="Any additional notes or comments"
								rows={3}
							/>
						</div>

						<div className="flex justify-end gap-2 pt-4">
							<Button
								type="button"
								variant="outline"
								onClick={() => navigate("/employee/field-reports")}
							>
								Cancel
							</Button>
							<Button type="submit" disabled={isLoading}>
								{isLoading ? (
									<>
										<Icon icon="solar:loading-bold-duotone" className="h-4 w-4 mr-2 animate-spin" />
										Submitting...
									</>
								) : (
									<>
										<Icon icon="solar:check-circle-bold-duotone" className="h-4 w-4 mr-2" />
										Submit Report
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
