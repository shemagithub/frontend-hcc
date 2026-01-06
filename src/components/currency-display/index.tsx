import { useCurrencyFormat } from "@/hooks/use-currency-format";
import { cn } from "@/utils";

interface CurrencyDisplayProps {
	amount: number | string | null | undefined;
	className?: string;
	showSymbol?: boolean;
	options?: Intl.NumberFormatOptions;
}

/**
 * Currency Display Component
 * Automatically updates when currency changes
 */
export default function CurrencyDisplay({ 
	amount, 
	className,
	showSymbol = true,
	options 
}: CurrencyDisplayProps) {
	const { formatCurrency } = useCurrencyFormat();
	
	return (
		<span className={cn(className)}>
			{formatCurrency(amount, undefined, options)}
		</span>
	);
}

