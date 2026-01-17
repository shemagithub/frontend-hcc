import { useLoginStateContext } from "@/pages/sys/login/providers/login-provider";
import { useRouter } from "@/routes/hooks";
import { useStaffInfo, useStaffSignOut } from "@/store/staffStore";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/ui/avatar";
import { useTranslation } from "react-i18next";
import { NavLink } from "react-router";
import { useControlPanelPath, getControlPanelPath } from "@/hooks/use-control-panel-path";

/**
 * Account Dropdown
 */
export default function AccountDropdown() {
	const { replace } = useRouter();
	const staffInfo = useStaffInfo();
	const signOut = useStaffSignOut();
	const { backToLogin } = useLoginStateContext();
	const { t } = useTranslation();
	const basePath = useControlPanelPath();
	
	const logout = async () => {
		try {
			await signOut();
			backToLogin();
		} catch (error) {
			console.log(error);
		} finally {
			replace("/auth/login");
		}
	};

	const displayName = `${staffInfo.firstName ?? ""} ${staffInfo.lastName ?? ""}`.trim() || staffInfo.email || "User";
	const email = staffInfo.email || "";
	const userRole = staffInfo?.role || "User";
	const avatarSrc = staffInfo.profileImage || (staffInfo as any).avatar || undefined;
	const initials = `${(staffInfo.firstName?.[0] ?? "").toUpperCase()}${(staffInfo.lastName?.[0] ?? "").toUpperCase()}` || "U";

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button variant="ghost" size="icon" className="rounded-full">
					<Avatar className="h-6 w-6">
						<AvatarImage src={avatarSrc} />
						<AvatarFallback className="text-[10px]">{initials}</AvatarFallback>
					</Avatar>
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent className="w-64">
				<div className="flex items-center gap-2 p-2">
					<Avatar className="h-10 w-10">
						<AvatarImage src={avatarSrc} />
						<AvatarFallback>{initials}</AvatarFallback>
					</Avatar>
					<div className="flex flex-col items-start flex-1">
						<div className="text-text-primary text-sm font-semibold">{displayName}</div>
						<div className="text-text-secondary text-xs">{email}</div>
						<div className="mt-1">
							<Badge variant="secondary" className="text-xs">
								{userRole}
							</Badge>
						</div>
					</div>
				</div>
				<DropdownMenuSeparator />
				<DropdownMenuItem asChild>
					<NavLink to="https://docs-admin.slashspaces.com/" target="_blank">
						{t("sys.docs")}
					</NavLink>
				</DropdownMenuItem>
				<DropdownMenuItem asChild>
					<NavLink to={getControlPanelPath("/profile", basePath)}>Profile</NavLink>
				</DropdownMenuItem>
				{/* Account link removed as requested */}
				<DropdownMenuSeparator />
				<DropdownMenuItem className="font-bold text-warning" onClick={logout}>
					{t("sys.login.logout")}
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
