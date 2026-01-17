import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Progress } from "@/ui/progress";
import { Text } from "@/ui/typography";

interface ProgressBarsChartProps {
	title?: string;
	sections: Array<{
		label: string;
		current: number;
		target?: number;
		unit?: string;
		showTarget?: boolean;
	}>;
}

export default function ProgressBarsChart({
	title = "Progress Overview",
	sections = [],
}: ProgressBarsChartProps) {
	// Ensure sections is always an array
	const safeSections = Array.isArray(sections) ? sections : [];
	
	if (safeSections.length === 0) {
		return (
			<Card>
				<CardHeader>
					<CardTitle className="text-lg font-semibold">{title}</CardTitle>
				</CardHeader>
				<CardContent>
					<Text className="text-sm text-muted-foreground">No data available</Text>
				</CardContent>
			</Card>
		);
	}
	
	return (
		<Card>
			<CardHeader>
				<CardTitle className="text-lg font-semibold">{title}</CardTitle>
			</CardHeader>
			<CardContent className="space-y-6">
				{safeSections.map((section, index) => {
					const percentage = section.target 
						? Math.min((section.current / section.target) * 100, 100)
						: 0;

					return (
						<div key={index} className="space-y-2">
							<div className="flex items-center justify-between">
								<Text className="text-sm font-medium">{section.label}</Text>
								<div className="flex items-center gap-4">
									{section.showTarget && section.target && (
										<Text className="text-xs text-muted-foreground">
											Goal: {section.target} {section.unit || ""}
										</Text>
									)}
									<Text className="text-sm font-semibold">
										{section.current} {section.unit || ""}
									</Text>
								</div>
							</div>
							{section.target && (
								<>
									<Progress value={percentage} className="h-2" />
									<div className="flex items-center justify-between text-xs text-muted-foreground">
										<span>Till Date: {section.current} {section.unit || ""}</span>
										{section.target && (
											<span>Target: {section.target} {section.unit || ""}</span>
										)}
									</div>
								</>
							)}
						</div>
					);
				})}
			</CardContent>
		</Card>
	);
}
