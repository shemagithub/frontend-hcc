// This page redirects to the main create project page with department pre-filled
import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useCurrentUserDepartment } from "@/hooks/use-current-user-department";
import { Icon } from "@/components/icon";
import { Card, CardContent } from "@/ui/card";
import { Text } from "@/ui/typography";

export default function DepartmentDirectorCreateProject() {
	const navigate = useNavigate();
	const { departmentName, hasDepartment } = useCurrentUserDepartment();

	useEffect(() => {
		// Redirect to the main create project page
		// The department will be auto-filled via URL params or state
		if (hasDepartment && departmentName) {
			navigate(`/projects/create?department=${encodeURIComponent(departmentName)}`, { replace: true });
		} else {
			navigate("/projects/create", { replace: true });
		}
	}, [navigate, departmentName, hasDepartment]);

	return (
		<div className="flex items-center justify-center min-h-[400px]">
			<Card className="w-full max-w-md">
				<CardContent className="pt-6">
					<div className="flex flex-col items-center justify-center space-y-4">
						<Icon icon="solar:loading-circle-bold-duotone" size={48} className="animate-spin text-primary" />
						<Text>Redirecting to create project page...</Text>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
