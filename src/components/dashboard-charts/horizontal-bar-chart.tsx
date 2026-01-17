import { Chart, useChart } from "@/components/chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";

interface HorizontalBarChartProps {
	title?: string;
	data: Array<{
		label: string;
		value: number;
	}>;
	unit?: string;
	showTopNote?: boolean;
	topNoteText?: string;
	color?: string;
}

export default function HorizontalBarChart({
	title = "Active Items",
	data,
	unit = "kWh",
	showTopNote = false,
	topNoteText,
	color = "#8b5cf6",
}: HorizontalBarChartProps) {
	// Sort data by value descending
	const sortedData = [...data].sort((a, b) => b.value - a.value);
	const categories = sortedData.map(item => item.label);
	const values = sortedData.map(item => item.value);

	const chartOptions = useChart({
		chart: {
			type: "bar",
		},
		plotOptions: {
			bar: {
				horizontal: true,
				barHeight: "60%",
				borderRadius: 4,
			},
		},
		dataLabels: {
			enabled: true,
			formatter: (val: number) => `${val} ${unit}`,
		},
		xaxis: {
			categories,
			labels: {
				formatter: (val: number) => `${val} ${unit}`,
			},
		},
		tooltip: {
			y: {
				formatter: (val: number) => `${val} ${unit}`,
			},
		},
		colors: [color],
	});

	const series = [
		{
			name: "Value",
			data: values,
		},
	];

	// Calculate top 3 percentage if needed
	const top3Total = sortedData.slice(0, 3).reduce((sum, item) => sum + item.value, 0);
	const total = sortedData.reduce((sum, item) => sum + item.value, 0);
	const top3Percentage = total > 0 ? ((top3Total / total) * 100).toFixed(1) : "0";

	return (
		<Card>
			<CardHeader>
				<CardTitle className="text-lg font-semibold">{title}</CardTitle>
			</CardHeader>
			<CardContent>
				<Chart type="bar" series={series} options={chartOptions} height={Math.max(300, categories.length * 50)} />
				{showTopNote && topNoteText && (
					<p className="text-xs text-muted-foreground mt-4 text-center">
						{topNoteText.replace("{percentage}", top3Percentage)}
					</p>
				)}
			</CardContent>
		</Card>
	);
}
