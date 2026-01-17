import { useLocation } from "react-router";

export function useBasePath(): string {
	const { pathname } = useLocation();
	
	// Extract base path from current location
	// e.g., /finance/ai-super-agents -> /finance
	// e.g., /project-manager/dashboard -> /project-manager
	const segments = pathname.split('/').filter(Boolean);
	if (segments.length > 0) {
		return `/${segments[0]}`;
	}
	return '';
}
