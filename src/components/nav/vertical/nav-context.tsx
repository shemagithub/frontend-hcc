import { createContext, useContext, useState, ReactNode } from "react";

interface NavContextType {
	openNavKey: string | null;
	setOpenNavKey: (key: string | null) => void;
}

const NavContext = createContext<NavContextType | undefined>(undefined);

export function useNavContext() {
	const context = useContext(NavContext);
	if (!context) {
		throw new Error("useNavContext must be used within NavProvider");
	}
	return context;
}

export function NavProvider({ children }: { children: ReactNode }) {
	const [openNavKey, setOpenNavKey] = useState<string | null>(null);

	return (
		<NavContext.Provider value={{ openNavKey, setOpenNavKey }}>
			{children}
		</NavContext.Provider>
	);
}

