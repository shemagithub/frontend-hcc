import bannerImage from "@/assets/images/background/banner-1.png";
import { Icon } from "@/components/icon";
import { useStaffInfo } from "@/store/staffStore";
import { themeVars } from "@/theme/theme.css";
import { Avatar, AvatarImage } from "@/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Text, Title } from "@/ui/typography";
import type { CSSProperties } from "react";
import ProfileTab from "./profile-tab";
import SecurityTab from "./security-tab";

function UserProfile() {
	const staff = useStaffInfo();

	const bgStyle: CSSProperties = {
		position: "absolute",
		inset: 0,
		background: `url(${bannerImage})`,
		backgroundSize: "cover",
		backgroundPosition: "50%",
		backgroundRepeat: "no-repeat",
	};

	// Get additional user information
	const departmentName = (staff as any).departmentName || (staff as any).department?.name || null;
	const controlPanel = (staff as any).controlPanel || (staff as any).control_panel || null;
	const status = (staff as any).status || (staff as any).isActive !== false ? "Active" : "Inactive";

	const tabs = [
		{
			icon: <Icon icon="solar:user-id-bold" size={24} className="mr-2" />,
			title: "Profile",
			content: <ProfileTab />,
		},
		{
			icon: <Icon icon="solar:lock-password-bold-duotone" size={24} className="mr-2" />,
			title: "Security",
			content: <SecurityTab />,
		},
	];

	return (
		<Tabs defaultValue={tabs[0].title} className="w-full">
			<div className="relative flex flex-col justify-center items-center gap-4 p-4 min-h-[200px]">
				<div style={bgStyle} className="h-full w-full z-1" />
				<div className="flex flex-col items-center justify-center gap-2 z-2 relative">
					<Avatar className="h-24 w-24 border-4 border-background shadow-lg">
						<AvatarImage src={staff.profileImage || (staff as any).avatar} className="rounded-full" />
					</Avatar>
					<div className="flex flex-col justify-center items-center gap-2">
						<div className="flex items-center gap-2">
							<Title as="h5" className="text-xl font-bold">
								{`${staff.firstName ?? ""} ${staff.lastName ?? ""}`.trim() || staff.email || "User"}
							</Title>
							<Icon icon="heroicons:check-badge-solid" size={20} color={themeVars.colors.palette.primary.default} />
						</div>
						<Text variant="body2" className="text-muted-foreground">
							{staff.position || staff.role || "Member"}
						</Text>
						{(departmentName || controlPanel) && (
							<div className="flex items-center gap-3 mt-1">
								{departmentName && (
									<Text variant="caption" className="text-muted-foreground">
										<Icon icon="solar:buildings-bold-duotone" size={14} className="inline mr-1" />
										{departmentName}
									</Text>
								)}
								{controlPanel && (
									<Text variant="caption" className="text-muted-foreground">
										<Icon icon="solar:monitor-smartphone-bold-duotone" size={14} className="inline mr-1" />
										{controlPanel}
									</Text>
								)}
							</div>
						)}
					</div>
				</div>
				<TabsList className="z-5 relative">
					{tabs.map((tab) => (
						<TabsTrigger key={tab.title} value={tab.title}>
							{tab.icon}
							{tab.title}
						</TabsTrigger>
					))}
				</TabsList>
			</div>

			{tabs.map((tab) => (
				<TabsContent key={tab.title} value={tab.title}>
					{tab.content}
				</TabsContent>
			))}
		</Tabs>
	);
}

export default UserProfile;
