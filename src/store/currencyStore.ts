import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Currency } from "@/components/currency-picker";

type CurrencyStore = {
	currency: Currency;
	actions: {
		setCurrency: (currency: Currency) => void;
	};
};

const useCurrencyStore = create<CurrencyStore>()(
	persist(
		(set) => ({
			currency: 'USD', // Default currency
			actions: {
				setCurrency: (currency) => {
					set({ currency });
				},
			},
		}),
		{
			name: "currency", // name of the item in the storage (must be unique)
			storage: createJSONStorage(() => localStorage), // (optional) by default, 'localStorage' is used
			partialize: (state) => ({ currency: state.currency }),
		},
	),
);

export const useCurrency = () => useCurrencyStore((state) => ({ 
	currency: state.currency, 
	setCurrency: state.actions.setCurrency 
}));

export default useCurrencyStore;

