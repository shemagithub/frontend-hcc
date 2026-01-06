import type { Currency } from "@/components/currency-picker";
import useCurrencyStore from "@/store/currencyStore";

// Exchange rates (as of a reference date - in production, fetch from API)
const EXCHANGE_RATES: Record<Currency, number> = {
	USD: 1.0,
	EUR: 0.92,
	GBP: 0.79,
	RWF: 1300.0, // Approximate rate
};

/**
 * Format currency value based on selected currency
 */
export function formatCurrency(
	amount: number | string | null | undefined,
	currency?: Currency,
	options?: Intl.NumberFormatOptions
): string {
	if (amount === null || amount === undefined || amount === '') {
		return '—';
	}

	const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
	
	if (isNaN(numAmount)) {
		return '—';
	}

	// Get current currency from store if not provided
	const currentCurrency = useCurrencyStore.getState().currency;
	const selectedCurrency = currency || currentCurrency;

	// Convert amount to selected currency (if not already in that currency)
	// In a real app, you'd need to know the original currency of the amount
	// For now, we'll assume amounts are in USD and convert to selected currency
	const convertedAmount = numAmount * EXCHANGE_RATES[selectedCurrency];

	// Format based on currency
	const currencySymbols: Record<Currency, string> = {
		USD: '$',
		EUR: '€',
		GBP: '£',
		RWF: 'RF ',
	};

	const symbol = currencySymbols[selectedCurrency];
	const defaultOptions: Intl.NumberFormatOptions = {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
		...options,
	};

	// For RWF, use different formatting (no decimals typically)
	if (selectedCurrency === 'RWF') {
		return `${symbol}${Math.round(convertedAmount).toLocaleString('en-US')}`;
	}

	return `${symbol}${convertedAmount.toLocaleString('en-US', defaultOptions)}`;
}

/**
 * Format currency value with currency code
 */
export function formatCurrencyWithCode(
	amount: number | string | null | undefined,
	currency?: Currency
): string {
	if (amount === null || amount === undefined || amount === '') {
		return '—';
	}

	const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
	
	if (isNaN(numAmount)) {
		return '—';
	}

	const currentCurrency = useCurrencyStore.getState().currency;
	const selectedCurrency = currency || currentCurrency;

	const convertedAmount = numAmount * EXCHANGE_RATES[selectedCurrency];

	if (selectedCurrency === 'RWF') {
		return `${Math.round(convertedAmount).toLocaleString('en-US')} ${selectedCurrency}`;
	}

	return `${convertedAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${selectedCurrency}`;
}

/**
 * Get currency symbol
 */
export function getCurrencySymbol(currency?: Currency): string {
	const currentCurrency = useCurrencyStore.getState().currency;
	const selectedCurrency = currency || currentCurrency;

	const currencySymbols: Record<Currency, string> = {
		USD: '$',
		EUR: '€',
		GBP: '£',
		RWF: 'RF ',
	};

	return currencySymbols[selectedCurrency];
}

/**
 * Convert amount from one currency to another
 */
export function convertCurrency(
	amount: number,
	fromCurrency: Currency,
	toCurrency: Currency
): number {
	if (fromCurrency === toCurrency) return amount;
	
	// Convert to USD first, then to target currency
	const usdAmount = amount / EXCHANGE_RATES[fromCurrency];
	return usdAmount * EXCHANGE_RATES[toCurrency];
}

