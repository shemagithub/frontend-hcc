import { useStaffToken } from "@/store/staffStore";
import { useCallback, useEffect } from "react";
import { useRouter } from "../hooks";

type Props = {
	children: React.ReactNode;
};
export default function LoginAuthGuard({ children }: Props) {
	const router = useRouter();
	const { accessToken } = useStaffToken();

	// Fallback: also check persisted token to avoid hydration timing issues
	const hasToken = Boolean(
		accessToken || (() => {
			try {
				const raw = localStorage.getItem("staffToken");
				if (!raw) return false;
				const parsed = JSON.parse(raw);
				return Boolean(parsed?.accessToken);
			} catch {
				return false;
			}
		})(),
	);

	const check = useCallback(() => {
		if (!hasToken) {
			router.replace("/auth/login");
		}
	}, [router, hasToken]);

	useEffect(() => {
		check();
	}, [check]);

	return <>{children}</>;
}
