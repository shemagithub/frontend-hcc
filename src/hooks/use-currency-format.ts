import { useCurrency } from "@/store/currencyStore";
import { formatCurrency as formatCurrencyUtil, formatCurrencyWithCode, getCurrencySymbol } from "@/utils/currency";
import type { Currency } from "@/components/currency-picker";

/**
 * Hook to format currency values in React components
 */
export function useCurrencyFormat() {
	const { currency } = useCurrency();

	return {
		currency,
		formatCurrency: (
			amount: number | string | null | undefined,
			currencyOverride?: Currency,
			options?: Intl.NumberFormatOptions
		) => formatCurrencyUtil(amount, currencyOverride || currency, options),
		formatCurrencyWithCode: (
			amount: number | string | null | undefined,
			currencyOverride?: Currency
		) => formatCurrencyWithCode(amount, currencyOverride || currency),
		getCurrencySymbol: (currencyOverride?: Currency) => getCurrencySymbol(currencyOverride || currency),
	};
}

