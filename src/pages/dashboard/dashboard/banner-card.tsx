import type { CSSProperties } from "react";
import bgImg from "@/assets/images/background/banner-1.png";
import Character from "@/assets/images/characters/character_3.png";
import { Icon } from "@/components/icon";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Text, Title } from "@/ui/typography";
import { useStaffInfo } from "@/store/staffStore";

export default function BannerCard() {
	const staffInfo = useStaffInfo();
	const userRole = staffInfo?.role || "User";
	
	const bgStyle: CSSProperties = {
		position: "absolute",
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		// !  When passing a URL of SVG to a manually constructed url() by JS, the variable should be wrapped within double quotes.
		// ! https://vite.dev/guide/assets.html
		backgroundImage: `url("${bgImg}")`,
		backgroundSize: "100%",
		backgroundPosition: "50%",
		backgroundRepeat: "no-repeat",
		opacity: 0.5,
	};
	return (
		<div className="relative bg-primary/90 rounded-lg overflow-hidden">
			<div className="p-4 sm:p-6 z-2 relative">
				<div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
					<div className="flex flex-col gap-3 sm:gap-4">
						<div className="flex items-center gap-3 flex-wrap">
							<Title as="h2" className="text-white text-xl sm:text-2xl">
								Project Management Control Center
							</Title>
							<Badge variant="secondary" className="bg-white/20 text-white border-white/30">
								<Icon icon="solar:user-id-bold-duotone" size={14} className="mr-1" />
								{userRole}
							</Badge>
						</div>
						<Text className="text-white/90 text-sm sm:text-base">
							Welcome back, {staffInfo?.firstName || ""} {staffInfo?.lastName || ""}. Monitor projects, track fuel usage, manage teams, and control finances all from one powerful dashboard.
							Get real-time insights into your construction and logistics operations.
						</Text>

						<Button
							variant="outline"
							size="sm"
							className="w-fit bg-white text-black hover:bg-white/90"
							onClick={() => window.open("/projects/create")}
						>
							<Icon icon="solar:add-circle-bold-duotone" size={20} />
							<span className="ml-2 font-semibold text-sm">Create New Project</span>
						</Button>
					</div>

					<div className="flex items-center justify-center md:justify-end">
						<img src={Character} className="w-40 h-40 sm:w-56 sm:h-56" alt="character" />
					</div>
				</div>
			</div>
			<div style={bgStyle} className="z-1" />
		</div>
	);
}
