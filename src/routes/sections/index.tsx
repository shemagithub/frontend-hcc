import { Navigate, type RouteObject } from "react-router";
import { authRoutes } from "./auth";
import { dashboardRoutes } from "./dashboard";
import { financeRoutes } from "./finance";
import { financeProjectRoutes } from "./finance-project";
import { logisticRoutes } from "./logistic";
import { logisticProjectRoutes } from "./logistic-project";
import { departmentDirectorRoutes } from "./department-director";
import { projectManagerRoutes } from "./project-manager";
import { mainRoutes } from "./main";

export const routesSection: RouteObject[] = [
	// Auth
	...authRoutes,
	// Dashboard
	...dashboardRoutes,
	// Finance
	...financeRoutes,
	// FinanceProject
	...financeProjectRoutes,
	// Logistic
	...logisticRoutes,
	// LogisticProject
	...logisticProjectRoutes,
	// Department Director
	...departmentDirectorRoutes,
	// Project Manager
	...projectManagerRoutes,
	// Main
	...mainRoutes,
	// No Match
	{ path: "*", element: <Navigate to="/404" replace /> },
];
