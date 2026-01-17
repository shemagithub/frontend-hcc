import { useMutation } from "@tanstack/react-query";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import staffAuthService, { type StaffSignInReq, type StaffUserInfo, type StaffToken } from "@/api/services/staffAuthService";

import { toast } from "sonner";
import { StorageEnum } from "#/enum";

type StaffStore = {
	staffInfo: Partial<StaffUserInfo>;
	staffToken: StaffToken;

	actions: {
		setStaffInfo: (staffInfo: StaffUserInfo) => void;
		setStaffToken: (token: StaffToken) => void;
		clearStaffInfoAndToken: () => void;
	};
};

const useStaffStore = create<StaffStore>()(
	persist(
		(set) => ({
			staffInfo: {},
			staffToken: {},
			actions: {
				setStaffInfo: (staffInfo) => {
					set({ staffInfo });
				},
				setStaffToken: (token) => {
					set({ staffToken: token });
				},
				clearStaffInfoAndToken() {
					set({ staffInfo: {}, staffToken: {} });
				},
			},
		}),
		{
			name: "staffStore", // name of the item in the storage (must be unique)
			storage: createJSONStorage(() => localStorage), // (optional) by default, 'localStorage' is used
			version: 1,
			migrate: (persistedState: any, version: number) => {
				// Normalize legacy shapes to current keys
				// Older versions stored under userInfo/userToken keys (StorageEnum values)
				const legacyUserInfo = persistedState?.[StorageEnum.UserInfo] ?? persistedState?.userInfo;
				const legacyUserToken = persistedState?.[StorageEnum.UserToken] ?? persistedState?.userToken;

				return {
					staffInfo: persistedState?.staffInfo ?? legacyUserInfo ?? {},
					staffToken: persistedState?.staffToken ?? legacyUserToken ?? {},
				};
			},
			partialize: (state) => ({
				// Persist under current state keys to ensure correct hydration
				staffInfo: state.staffInfo,
				staffToken: state.staffToken,
			}),
		},
	),
);

export const useStaffInfo = () => useStaffStore((state) => state.staffInfo);
export const useStaffToken = () => useStaffStore((state) => state.staffToken);
export const useStaffActions = () => useStaffStore((state) => state.actions);

export const useStaffSignIn = () => {
	const { setStaffToken, setStaffInfo, clearStaffInfoAndToken } = useStaffActions();

	const signInMutation = useMutation({
		mutationFn: staffAuthService.authenticateStaff,
	});

	const signIn = async (data: StaffSignInReq) => {
		try {
			const res = await signInMutation.mutateAsync(data);
			const { data: staffData } = res;
			
			// Validate staff data
			if (!staffData || !staffData.id) {
				throw new Error('Invalid staff data received from server');
			}
			
			// Check if account is active
			if (staffData.status !== 'active') {
				throw new Error('Account is not active. Please contact administrator.');
			}
			
			// Create a simple token for staff authentication
			const accessToken = `staff_${staffData.id}_${Date.now()}`;
			const staffToken = { accessToken };
			
			setStaffToken(staffToken);
			setStaffInfo(staffData);
			
			// Store token in localStorage for persistence
			localStorage.setItem('staffToken', JSON.stringify(staffToken));
			localStorage.setItem('staffInfo', JSON.stringify(staffData));
			
			// Return the response for role checking
			return res;
			
		} catch (err: any) {
			// Clear any partial state on error
			clearStaffInfoAndToken();
			localStorage.removeItem('staffToken');
			localStorage.removeItem('staffInfo');
			
			// Re-throw the error for the login form to handle
			throw err;
		}
	};

	return signIn;
};

export const useStaffSignOut = () => {
	const { clearStaffInfoAndToken } = useStaffActions();

	const signOut = async () => {
		try {
			await staffAuthService.logoutStaff();
			clearStaffInfoAndToken();
			localStorage.removeItem('staffToken');
			localStorage.removeItem('staffInfo');
		} catch (err: any) {
			console.error('Sign out error:', err);
		}
	};

	return signOut;
};

export default useStaffStore;
