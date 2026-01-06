import { useState, useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router";
import { Icon } from "@/components/icon";
import { Button } from "@/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/card";
import { toast } from "sonner";

export default function DocumentViewerPage() {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const [documentData, setDocumentData] = useState<{ name: string; url: string; type: string } | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [isFullscreen, setIsFullscreen] = useState(false);

	useEffect(() => {
		// Get document data from URL parameters
		const name = searchParams.get("name") || "document";
		const url = decodeURIComponent(searchParams.get("url") || "");
		const type = decodeURIComponent(searchParams.get("type") || "application/pdf");

		if (url) {
			// Process the URL - handle base64 data
			let processedUrl = url;
			
			if (url.startsWith("data:")) {
				// Already a data URL
				processedUrl = url;
			} else if (url.length > 100 && !url.startsWith("http") && !url.startsWith("/")) {
				// Likely base64 without prefix, add it
				processedUrl = `data:${type};base64,${url}`;
			} else if (!url.startsWith("http") && !url.startsWith("/")) {
				// Try as file path
				processedUrl = `/api/files/${encodeURIComponent(url)}`;
			}

			setDocumentData({
				name: decodeURIComponent(name),
				url: processedUrl,
				type: type,
			});
		} else {
			toast.error("No document URL provided");
			navigate(-1); // Go back
		}
		setIsLoading(false);
	}, [id, searchParams, navigate]);

	const handleDownload = () => {
		if (!documentData) return;

		try {
			if (documentData.url.startsWith('data:')) {
				// Convert data URL to blob for download
				fetch(documentData.url)
					.then(res => res.blob())
					.then(blob => {
						const url = URL.createObjectURL(blob);
						const link = document.createElement("a");
						link.href = url;
						link.download = documentData.name;
						document.body.appendChild(link);
						link.click();
						document.body.removeChild(link);
						URL.revokeObjectURL(url);
						toast.success(`Downloading ${documentData.name}...`);
					})
					.catch(() => {
						// Fallback: try direct download
						const link = document.createElement("a");
						link.href = documentData.url;
						link.download = documentData.name;
						document.body.appendChild(link);
						link.click();
						document.body.removeChild(link);
						toast.success("Download started");
					});
			} else {
				// Regular URL
				const link = document.createElement("a");
				link.href = documentData.url;
				link.download = documentData.name;
				link.target = "_blank";
				document.body.appendChild(link);
				link.click();
				document.body.removeChild(link);
				toast.success(`Downloading ${documentData.name}...`);
			}
		} catch (error) {
			console.error('Error downloading file:', error);
			toast.error('Failed to download file. Please try again.');
		}
	};

	const handleGoBack = () => {
		navigate(-1);
	};

	if (isLoading) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="text-muted-foreground">Loading document...</div>
			</div>
		);
	}

	if (!documentData) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="text-center space-y-4">
					<Icon icon="solar:file-remove-bold-duotone" className="h-16 w-16 text-muted-foreground mx-auto" />
					<p className="text-muted-foreground">Document not found</p>
					<Button onClick={handleGoBack}>Go Back</Button>
				</div>
			</div>
		);
	}

	return (
		<div className={`${isFullscreen ? 'fixed inset-0 z-50 bg-background' : 'container mx-auto py-6'} space-y-4`}>
			{/* Header */}
			{!isFullscreen && (
				<div className="flex items-center justify-between">
					<div className="flex items-center gap-4">
						<Button
							variant="ghost"
							size="sm"
							onClick={handleGoBack}
						>
							<Icon icon="solar:arrow-left-bold-duotone" className="h-4 w-4 mr-2" />
							Back
						</Button>
						<div>
							<h1 className="text-2xl font-bold">{documentData.name}</h1>
							<p className="text-sm text-muted-foreground">Document Viewer</p>
						</div>
					</div>
					<div className="flex gap-2">
						<Button
							variant="outline"
							onClick={() => setIsFullscreen(!isFullscreen)}
							title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
						>
							<Icon icon={isFullscreen ? "solar:minimize-square-bold-duotone" : "solar:maximize-square-bold-duotone"} className="h-4 w-4 mr-2" />
							{isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
						</Button>
						<Button onClick={handleDownload}>
							<Icon icon="solar:download-bold-duotone" className="h-4 w-4 mr-2" />
							Download
						</Button>
					</div>
				</div>
			)}

			{/* Document Viewer */}
			<Card className={isFullscreen ? 'h-full m-0 rounded-none border-0' : ''}>
				{isFullscreen && (
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<div className="flex items-center gap-4">
							<Button
								variant="ghost"
								size="sm"
								onClick={handleGoBack}
							>
								<Icon icon="solar:arrow-left-bold-duotone" className="h-4 w-4 mr-2" />
								Back
							</Button>
							<CardTitle className="truncate">{documentData.name}</CardTitle>
						</div>
						<div className="flex gap-2">
							<Button
								variant="outline"
								size="sm"
								onClick={() => setIsFullscreen(false)}
							>
								<Icon icon="solar:minimize-square-bold-duotone" className="h-4 w-4 mr-2" />
								Exit Fullscreen
							</Button>
							<Button size="sm" onClick={handleDownload}>
								<Icon icon="solar:download-bold-duotone" className="h-4 w-4 mr-2" />
								Download
							</Button>
						</div>
					</CardHeader>
				)}
				<CardContent className={isFullscreen ? 'h-[calc(100vh-120px)] p-0' : 'p-0'}>
					<div className={`border rounded-lg overflow-hidden bg-muted/50 ${isFullscreen ? 'h-full' : 'h-[calc(100vh-300px)]'}`}>
						{documentData.type.startsWith('image/') ? (
							<img
								src={documentData.url}
								alt={documentData.name}
								className="w-full h-full object-contain"
								onError={(e) => {
									console.error('Error loading image:', e);
									toast.error('Failed to load image. Please try downloading instead.');
								}}
							/>
						) : documentData.type === 'application/pdf' || documentData.url.endsWith('.pdf') ? (
							<iframe
								src={documentData.url}
								className="w-full h-full border-0"
								title={documentData.name}
								onError={() => {
									toast.error('Failed to load PDF. Please try downloading instead.');
								}}
							/>
						) : documentData.type.startsWith('text/') || documentData.type === 'text/plain' || documentData.type === 'text/csv' || documentData.url.endsWith('.txt') || documentData.url.endsWith('.csv') ? (
							<div className="h-full overflow-auto p-4">
								<iframe
									src={documentData.url}
									className="w-full h-full border-0"
									title={documentData.name}
									onError={() => {
										fetch(documentData.url)
											.then(res => res.text())
											.then(text => {
												const iframe = document.querySelector(`iframe[title="${documentData.name}"]`) as HTMLIFrameElement;
												if (iframe && iframe.contentDocument) {
													iframe.contentDocument.open();
													iframe.contentDocument.write(`<pre style="padding: 20px; font-family: monospace; white-space: pre-wrap;">${text.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>`);
													iframe.contentDocument.close();
												}
											})
											.catch(() => {
												toast.error('Failed to load file. Please try downloading instead.');
											});
									}}
								/>
							</div>
						) : documentData.type.includes('word') || documentData.type.includes('excel') || documentData.type.includes('spreadsheet') || documentData.url.endsWith('.doc') || documentData.url.endsWith('.docx') || documentData.url.endsWith('.xls') || documentData.url.endsWith('.xlsx') ? (
							<div className="flex flex-col items-center justify-center h-full p-8 text-center">
								<Icon icon="solar:file-check-bold-duotone" className="h-16 w-16 text-muted-foreground mb-4" />
								<p className="text-muted-foreground mb-4">
									Office document preview not available. Please download to view.
								</p>
								<Button onClick={handleDownload}>
									<Icon icon="solar:download-bold-duotone" className="mr-2 h-4 w-4" />
									Download File
								</Button>
							</div>
						) : (
							<div className="flex flex-col items-center justify-center h-full p-8 text-center">
								<Icon icon="solar:file-bold-duotone" className="h-16 w-16 text-muted-foreground mb-4" />
								<p className="text-muted-foreground mb-4">
									No preview available for this file type.
								</p>
								<Button onClick={handleDownload}>
									<Icon icon="solar:download-bold-duotone" className="mr-2 h-4 w-4" />
									Download File
								</Button>
							</div>
						)}
					</div>
				</CardContent>
			</Card>
		</div>
	);
}

