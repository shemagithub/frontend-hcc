import { Icon } from "@/components/icon";
import { Button } from "@/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/ui/dropdown-menu";
import { useCurrency } from "@/store/currencyStore";

export type Currency = 'USD' | 'EUR' | 'GBP' | 'RWF';

const CURRENCY_MAP: Record<Currency, { label: string; symbol: string; icon: string }> = {
	USD: { label: 'US Dollar', symbol: '$', icon: 'solar:dollar-bold-duotone' },
	EUR: { label: 'Euro', symbol: '€', icon: 'solar:euro-bold-duotone' },
	GBP: { label: 'British Pound', symbol: '£', icon: 'solar:sterling-bold-duotone' },
	RWF: { label: 'Rwandan Franc', symbol: 'RF', icon: 'solar:wallet-money-bold-duotone' },
};

/**
 * Currency Picker Component
 */
export default function CurrencyPicker() {
	const { currency, setCurrency } = useCurrency();

	const currencyList: Currency[] = ['USD', 'EUR', 'GBP', 'RWF'];

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button variant="ghost" size="icon" className="rounded-full" title={`Currency: ${currency}`}>
					<Icon icon={CURRENCY_MAP[currency].icon} size="20" />
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end">
				{currencyList.map((curr) => (
					<DropdownMenuItem 
						key={curr} 
						onClick={() => setCurrency(curr)}
						className={currency === curr ? 'bg-accent' : ''}
					>
						<Icon icon={CURRENCY_MAP[curr].icon} size="18" className="mr-2" />
						<span className="font-semibold mr-2">{curr}</span>
						<span className="text-muted-foreground">{CURRENCY_MAP[curr].label}</span>
					</DropdownMenuItem>
				))}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}

