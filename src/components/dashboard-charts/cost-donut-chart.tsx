import { Chart, useChart } from "@/components/chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";

interface CostDonutChartProps {
	title?: string;
	total: number;
	data: Array<{
		label: string;
		value: number;
		color?: string;
	}>;
	currency?: string;
}

export default function CostDonutChart({ 
	title = "Cost Predicted", 
	total, 
	data,
	currency = "$"
}: CostDonutChartProps) {
	const series = data.map(item => item.value);
	const labels = data.map(item => item.label);
	const colors = data.map(item => item.color || "#3b82f6");

	const chartOptions = useChart({
		labels,
		colors,
		stroke: {
			show: false,
		},
		legend: {
			show: true,
			position: "right",
			horizontalAlign: "right",
		},
		tooltip: {
			fillSeriesColor: false,
			y: {
				formatter: (value: number) => `${currency}${value.toFixed(2)}`,
			},
		},
		plotOptions: {
			pie: {
				donut: {
					size: "70%",
					labels: {
						show: true,
						total: {
							show: true,
							label: "Total",
							fontSize: "20px",
							fontWeight: 600,
							color: "#64748b",
							formatter: () => `${currency}${total.toFixed(2)}`,
						},
					},
				},
			},
		},
	});

	return (
		<Card>
			<CardHeader>
				<CardTitle className="text-lg font-semibold">{title}</CardTitle>
			</CardHeader>
			<CardContent>
				<Chart type="donut" series={series} options={chartOptions} height={300} />
			</CardContent>
		</Card>
	);
}
