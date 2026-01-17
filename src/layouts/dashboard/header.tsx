import type { ReactNode } from "react";
import LocalePicker from "@/components/locale-picker";
import CurrencyPicker from "@/components/currency-picker";
import { useSettings } from "@/store/settingStore";
import { cn } from "@/utils";
import { useStaffInfo } from "@/store/staffStore";
import AccountDropdown from "../components/account-dropdown";
import ActiveProjectIndicator from "../components/active-project-indicator";
import BreadCrumb from "../components/bread-crumb";
import CollaborationTools from "../components/collaboration-tools";
import FuelStatusSnapshot from "../components/fuel-status-snapshot";
import NoticeButton from "../components/notice";
import QuickAddButton from "../components/quick-add-button";
import QuickReportsAccess from "../components/quick-reports-access";
import SearchBar from "../components/search-bar";
import SettingButton from "../components/setting-button";
import TodaysTasksCalendar from "../components/todays-tasks-calendar";

interface HeaderProps {
	leftSlot?: ReactNode;
}

export default function Header({ leftSlot }: HeaderProps) {
	const { breadCrumb } = useSettings();
	const staff = useStaffInfo();

	// Check if user is in employee control panel
	const controlPanel = (staff?.controlPanel || (staff as any)?.control_panel || '').toLowerCase().trim();
	const isEmployeeControlPanel = 
		controlPanel === 'employee' || 
		controlPanel === 'employees' ||
		controlPanel.includes('employee');

	return (
		<header
			data-slot="slash-layout-header"
			className={cn(
				"sticky top-0 left-0 right-0 z-app-bar",
				"flex items-center justify-between px-2 sm:px-4 grow-0 shrink-0",
				"bg-background/80 backdrop-blur-xl border-b border-border/50",
				"h-[var(--layout-header-height)]",
			)}
		>
			<div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
				{leftSlot}

				{/* Active Project Indicator - Hidden on mobile */}
				<div className="hidden sm:block">
					<ActiveProjectIndicator />
				</div>

				{/* Breadcrumb - Responsive visibility */}
				<div className="hidden lg:block min-w-0 flex-1">{breadCrumb && <BreadCrumb />}</div>
			</div>

			{/* Desktop Actions */}
			<div className="hidden lg:flex items-center gap-2">
				<QuickAddButton />
				<SearchBar />
				{!isEmployeeControlPanel && <FuelStatusSnapshot />}
				<QuickReportsAccess />
				<TodaysTasksCalendar />
				<CollaborationTools />
				<NoticeButton />
				<CurrencyPicker />
				<LocalePicker />
				<SettingButton />
				<AccountDropdown />
			</div>

			{/* Tablet Actions */}
			<div className="hidden md:flex lg:hidden items-center gap-1">
				<QuickAddButton />
				<SearchBar />
				{!isEmployeeControlPanel && <FuelStatusSnapshot />}
				<TodaysTasksCalendar />
				<NoticeButton />
				<CurrencyPicker />
				<LocalePicker />
				<SettingButton />
				<AccountDropdown />
			</div>

			{/* Mobile Actions */}
			<div className="flex md:hidden items-center gap-1">
				<QuickAddButton />
				<SearchBar />
				<NoticeButton />
				<CurrencyPicker />
				<LocalePicker />
				<AccountDropdown />
			</div>
		</header>
	);
}
