import { useMemo } from 'react';
import { useStaffInfo } from '@/store/staffStore';

/**
 * Hook to get the current logged-in user's department information
 * @returns Object containing departmentId, departmentName, and departmentCode
 */
export function useCurrentUserDepartment() {
	const staff = useStaffInfo();

	return useMemo(() => {
		// Try to get from staff store first
		let departmentId = staff?.departmentId;
		let departmentName = staff?.departmentName || staff?.department;
		let departmentCode = staff?.departmentCode;

		// Fallback to localStorage if not in store
		if (!departmentId) {
			try {
				const storedStaffInfo = localStorage.getItem('staffInfo');
				if (storedStaffInfo) {
					const parsed = JSON.parse(storedStaffInfo);
					departmentId = parsed?.departmentId;
					departmentName = parsed?.departmentName || parsed?.department;
					departmentCode = parsed?.departmentCode;
				}
			} catch (e) {
				console.error('Error parsing staff info from localStorage:', e);
			}
		}

		return {
			departmentId: departmentId || null,
			departmentName: departmentName || null,
			departmentCode: departmentCode || null,
			hasDepartment: !!departmentId,
		};
	}, [staff]);
}
