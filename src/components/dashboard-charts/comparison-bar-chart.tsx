import { Chart, useChart } from "@/components/chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";

interface ComparisonBarChartProps {
	title?: string;
	period1: { label: string; value: number };
	period2: { label: string; value: number };
	currency?: string;
	showPercentage?: boolean;
}

export default function ComparisonBarChart({
	title = "Change in Cost",
	period1,
	period2,
	currency = "$",
	showPercentage = true,
}: ComparisonBarChartProps) {
	const change = ((period2.value - period1.value) / period1.value) * 100;
	const isIncrease = change > 0;

	const chartOptions = useChart({
		chart: {
			type: "bar",
		},
		plotOptions: {
			bar: {
				horizontal: false,
				columnWidth: "60%",
				borderRadius: 4,
			},
		},
		dataLabels: {
			enabled: true,
			formatter: (val: number) => `${currency}${val.toFixed(2)}`,
		},
		xaxis: {
			categories: [period1.label, period2.label],
		},
		yaxis: {
			labels: {
				formatter: (val: number) => `${currency}${val.toFixed(0)}`,
			},
		},
		tooltip: {
			y: {
				formatter: (val: number) => `${currency}${val.toFixed(2)}`,
			},
		},
		colors: ["#3b82f6", "#10b981"],
	});

	const series = [
		{
			name: "Value",
			data: [period1.value, period2.value],
		},
	];

	return (
		<Card>
			<CardHeader>
				<CardTitle className="text-lg font-semibold">{title}</CardTitle>
			</CardHeader>
			<CardContent>
				<Chart type="bar" series={series} options={chartOptions} height={280} />
				{showPercentage && (
					<div className="flex items-center justify-end gap-2 mt-4">
						<Badge variant={isIncrease ? "destructive" : "success"} className="flex items-center gap-1">
							<Icon 
								icon={isIncrease ? "solar:arrow-up-bold-duotone" : "solar:arrow-down-bold-duotone"} 
								size={14} 
							/>
							{Math.abs(change).toFixed(2)}% {isIncrease ? "INCREASE" : "DECREASE"} IN COST
						</Badge>
					</div>
				)}
			</CardContent>
		</Card>
	);
}
