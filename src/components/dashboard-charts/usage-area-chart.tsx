import { Chart, useChart } from "@/components/chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";

interface UsageAreaChartProps {
	title?: string;
	historicalData: Array<{ date: string; value: number }>;
	predictedData: Array<{ date: string; value: number }>;
	historicalLabel?: string;
	predictedLabel?: string;
	predictedValue?: number;
	unit?: string;
}

export default function UsageAreaChart({
	title = "Usage Estimate",
	historicalData,
	predictedData,
	historicalLabel = "Till Nov",
	predictedLabel = "Predicted",
	predictedValue,
	unit = "kWh",
}: UsageAreaChartProps) {
	// Combine historical and predicted data
	const allDates = [...historicalData.map(d => d.date), ...predictedData.map(d => d.date)];
	const historicalValues = historicalData.map(d => d.value);
	const predictedValues = predictedData.map(d => d.value);

	// Pad arrays to same length
	const maxLength = Math.max(historicalValues.length, predictedValues.length);
	const paddedHistorical = [...historicalValues, ...new Array(maxLength - historicalValues.length).fill(null)];
	const paddedPredicted = [...new Array(maxLength - predictedValues.length).fill(null), ...predictedValues];

	const chartOptions = useChart({
		chart: {
			type: "area",
			stacked: false,
		},
		stroke: {
			curve: "smooth",
			width: 2,
		},
		fill: {
			type: "gradient",
			gradient: {
				shadeIntensity: 1,
				opacityFrom: 0.7,
				opacityTo: 0.3,
			},
		},
		colors: ["#ec4899", "#3b82f6"],
		xaxis: {
			categories: allDates,
			labels: {
				rotate: -45,
			},
		},
		yaxis: {
			labels: {
				formatter: (val: number) => `${val} ${unit}`,
			},
		},
		tooltip: {
			y: {
				formatter: (val: number) => `${val} ${unit}`,
			},
		},
		legend: {
			show: true,
			position: "top",
		},
		markers: {
			size: 4,
			colors: ["#ef4444"],
			strokeColors: "#fff",
			strokeWidth: 2,
		},
	});

	const series = [
		{
			name: historicalLabel,
			data: paddedHistorical,
		},
		{
			name: predictedLabel,
			data: paddedPredicted,
		},
	];

	return (
		<Card>
			<CardHeader>
				<div className="flex items-center justify-between">
					<CardTitle className="text-lg font-semibold">{title}</CardTitle>
					{predictedValue !== undefined && (
						<div className="text-right">
							<p className="text-sm font-semibold text-primary">
								{predictedLabel} {predictedValue} {unit}
							</p>
						</div>
					)}
				</div>
			</CardHeader>
			<CardContent>
				<Chart type="area" series={series} options={chartOptions} height={300} />
			</CardContent>
		</Card>
	);
}
