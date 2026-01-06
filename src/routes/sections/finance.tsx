import { Navigate, type RouteObject } from "react-router";
import FinanceLayout from "@/layouts/finance";
import LoginAuthGuard from "@/routes/components/login-auth-guard";
import { Component } from "@/routes/sections/dashboard/utils";

export const financeRoutes: RouteObject[] = [
	{
		path: "finance",
		element: (
			<LoginAuthGuard>
				<FinanceLayout />
			</LoginAuthGuard>
		),
		children: [
			{ index: true, element: <Navigate to="/finance/dashboard" replace /> },
			{ path: "dashboard", element: Component("/pages/finance/dashboard") },
			{ path: "invoices", element: Component("/pages/finance/invoices") },
			{ path: "invoices/create", element: Component("/pages/finance/invoices/create") },
			{ path: "invoices/paid", element: Component("/pages/finance/invoices/paid") },
			{ path: "invoices/unpaid", element: Component("/pages/finance/invoices/unpaid") },
			{ path: "payments", element: Component("/pages/finance/payments") },
			{ path: "payments/record", element: Component("/pages/finance/payments/record") },
			{ path: "payments/verify", element: Component("/pages/finance/payments/verify") },
			{ path: "expenses", element: Component("/pages/finance/expenses") },
			{ path: "expenses/add", element: Component("/pages/finance/expenses/add") },
			{ path: "expenses/categories", element: Component("/pages/finance/expenses/categories") },
			{ path: "budget", element: Component("/pages/finance/budget") },
			{ path: "budget/projects", element: Component("/pages/finance/budget/projects") },
			{ path: "budget/departments", element: Component("/pages/finance/budget/departments") },
			{ path: "budget/analysis", element: Component("/pages/finance/budget/analysis") },
			{ path: "budget/profit-loss", element: Component("/pages/finance/budget/profit-loss") },
			{ path: "reports", element: Component("/pages/finance/reports") },
			{ path: "reports/monthly", element: Component("/pages/finance/reports/monthly") },
			{ path: "reports/quarterly", element: Component("/pages/finance/reports/quarterly") },
			{ path: "reports/yearly", element: Component("/pages/finance/reports/yearly") },
			{ path: "reports/custom", element: Component("/pages/finance/reports/custom") },
			{ path: "projects", element: Component("/pages/finance/projects") },
			{ path: "projects/funding", element: Component("/pages/finance/projects/funding") },
			{ path: "projects/expenses", element: Component("/pages/finance/projects/expenses") },
			{ path: "projects/profits", element: Component("/pages/finance/projects/profits") },
			{ path: "contracts", element: Component("/pages/finance/contracts") },
			{ path: "contracts/schedules", element: Component("/pages/finance/contracts/schedules") },
			{ path: "contracts/renewals", element: Component("/pages/finance/contracts/renewals") },
			{ path: "stakeholders", element: Component("/pages/finance/stakeholders") },
			{ path: "stakeholders/clients", element: Component("/pages/finance/stakeholders/clients") },
			{ path: "stakeholders/vendors", element: Component("/pages/finance/stakeholders/vendors") },
			{ path: "stakeholders/suppliers", element: Component("/pages/finance/stakeholders/suppliers") },
			{ path: "payroll", element: Component("/pages/finance/payroll") },
			{ path: "payroll/salaries", element: Component("/pages/finance/payroll/salaries") },
			{ path: "payroll/deductions", element: Component("/pages/finance/payroll/deductions") },
			{ path: "payroll/bonuses", element: Component("/pages/finance/payroll/bonuses") },
			{ path: "payroll/taxes", element: Component("/pages/finance/payroll/taxes") },
			{ path: "notifications", element: Component("/pages/finance/notifications") },
			// Collaboration (accessible to all)
			{
				path: "collaboration",
				children: [
					{ path: "messenger", element: Component("/pages/collaboration/messenger") },
					{ path: "discussion", element: Component("/pages/collaboration/discussion") },
				],
			},
			{ path: "profile", element: Component("/pages/finance/profile") },
			{ path: "settings", element: Component("/pages/finance/settings") },
		],
	},
];
