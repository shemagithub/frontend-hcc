import { Chart, useChart } from "@/components/chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";

interface GaugeChartProps {
	title?: string;
	value: number;
	maxValue?: number;
	unit?: string;
	color?: string;
}

export default function GaugeChart({
	title = "Intensity",
	value,
	maxValue = 100,
	unit = "kWh/Sqft",
	color = "#06b6d4",
}: GaugeChartProps) {
	const percentage = (value / maxValue) * 100;

	const chartOptions = useChart({
		chart: {
			type: "radialBar",
		},
		plotOptions: {
			radialBar: {
				hollow: {
					margin: 0,
					size: "70%",
				},
				track: {
					background: "#e5e7eb",
					strokeWidth: "100%",
				},
				dataLabels: {
					show: true,
					name: {
						show: false,
					},
					value: {
						show: true,
						fontSize: "24px",
						fontWeight: 600,
						offsetY: 8,
						formatter: () => `${value} ${unit}`,
					},
				},
			},
		},
		colors: [color],
		stroke: {
			lineCap: "round",
		},
	});

	const series = [percentage];

	return (
		<Card>
			<CardHeader>
				<CardTitle className="text-lg font-semibold">{title}</CardTitle>
			</CardHeader>
			<CardContent>
				<div className="flex items-center justify-center">
					<Chart type="radialBar" series={series} options={chartOptions} height={280} />
				</div>
			</CardContent>
		</Card>
	);
}
