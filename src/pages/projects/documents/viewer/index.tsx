import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { Icon } from "@/components/icon";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Text } from "@/ui/typography";
import { toast } from "sonner";
import documentService, { type Document } from "@/api/services/documentService";

export default function DocumentViewerPage() {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const [document, setDocument] = useState<Document | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [isFullscreen, setIsFullscreen] = useState(false);

	useEffect(() => {
		const loadDocument = async () => {
			if (!id) {
				toast.error("Document ID is required");
				navigate("/projects/documents");
				return;
			}

			try {
				setIsLoading(true);
				const response = await documentService.getDocumentById(id);
				if (response.success && response.data) {
					setDocument(response.data);
				} else {
					toast.error("Document not found");
					navigate("/projects/documents");
				}
			} catch (error: any) {
				console.error("Error loading document:", error);
				toast.error(error.message || "Failed to load document");
				navigate("/projects/documents");
			} finally {
				setIsLoading(false);
			}
		};

		loadDocument();
	}, [id, navigate]);

	const handleDownload = async () => {
		if (!document || !document.fileData) {
			toast.error("Document file data not available");
			return;
		}

		// Store reference to DOM document to avoid naming conflict
		const domDocument = window.document;
		const docData = document; // Store document state in a different variable

		try {
			let fileData = docData.fileData.trim();
			let mimeType = docData.fileType || 'application/octet-stream';
			
			// Handle base64 data - check if it already has data URL prefix
			let base64Data = fileData;
			if (fileData.startsWith('data:')) {
				// Extract mime type and base64 data from data URL
				const commaIndex = fileData.indexOf(',');
				if (commaIndex !== -1) {
					const header = fileData.substring(0, commaIndex);
					const mimeMatch = header.match(/data:([^;]+)/);
					if (mimeMatch) {
						mimeType = mimeMatch[1].trim();
					}
					base64Data = fileData.substring(commaIndex + 1); // Get base64 data after comma
				}
			}
			
			// Clean base64 string (remove whitespace)
			base64Data = base64Data.replace(/\s/g, '');
			
			// Convert base64 to blob
			try {
				const byteCharacters = atob(base64Data);
				const byteNumbers = new Array(byteCharacters.length);
				for (let i = 0; i < byteCharacters.length; i++) {
					byteNumbers[i] = byteCharacters.charCodeAt(i);
				}
				const byteArray = new Uint8Array(byteNumbers);
				const blob = new Blob([byteArray], { type: mimeType });
				
				// Create download link
				const url = URL.createObjectURL(blob);
				const link = domDocument.createElement("a");
				link.href = url;
				link.download = docData.name;
				link.style.display = 'none';
				domDocument.body.appendChild(link);
				link.click();
				domDocument.body.removeChild(link);
				
				// Clean up after a delay
				setTimeout(() => {
					URL.revokeObjectURL(url);
				}, 100);
				
				toast.success(`Downloading ${docData.name}...`);
				return;
			} catch (atobError) {
				console.error('Error decoding base64:', atobError);
				// Fall through to fallback
			}
		} catch (error: any) {
			console.error('Error downloading file:', error);
		}
		
		// Fallback: try using data URL directly
		try {
			let downloadUrl = docData.fileData;
			if (!downloadUrl.startsWith('data:') && !downloadUrl.startsWith('http') && !downloadUrl.startsWith('/')) {
				const fileType = docData.fileType || 'application/octet-stream';
				downloadUrl = `data:${fileType};base64,${downloadUrl}`;
			}
			
			// Try fetch approach first
			try {
				const response = await fetch(downloadUrl);
				const blob = await response.blob();
				const url = URL.createObjectURL(blob);
				const link = domDocument.createElement("a");
				link.href = url;
				link.download = docData.name;
				link.style.display = 'none';
				domDocument.body.appendChild(link);
				link.click();
				domDocument.body.removeChild(link);
				setTimeout(() => URL.revokeObjectURL(url), 100);
				toast.success(`Downloading ${docData.name}...`);
			} catch (fetchError) {
				// Final fallback: direct link
				const link = domDocument.createElement("a");
				link.href = downloadUrl;
				link.download = docData.name;
				link.style.display = 'none';
				domDocument.body.appendChild(link);
				link.click();
				domDocument.body.removeChild(link);
				toast.success("Download started");
			}
		} catch (fallbackError) {
			console.error('Fallback download error:', fallbackError);
			toast.error('Failed to download file. Please try again.');
		}
	};

	const handleGoBack = () => {
		navigate("/projects/documents");
	};

	const getDocumentUrl = (): string => {
		if (!document || !document.fileData) return "";
		
		let url = document.fileData;
		const fileType = document.fileType || 'application/octet-stream';
		
		// If it's a base64 string without data URL prefix, add it
		if (!url.startsWith('data:') && !url.startsWith('http') && !url.startsWith('/')) {
			url = `data:${fileType};base64,${url}`;
		}
		
		return url;
	};

	if (isLoading) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="text-center space-y-4">
					<Icon icon="solar:loading-bold-duotone" className="h-12 w-12 animate-spin text-primary mx-auto" />
					<Text className="text-muted-foreground">Loading document...</Text>
				</div>
			</div>
		);
	}

	if (!document) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="text-center space-y-4">
					<Icon icon="solar:file-remove-bold-duotone" className="h-16 w-16 text-muted-foreground mx-auto" />
					<Text className="text-muted-foreground">Document not found</Text>
					<Button onClick={handleGoBack}>Go Back</Button>
				</div>
			</div>
		);
	}

	const documentUrl = getDocumentUrl();
	const fileType = document.fileType?.toLowerCase() || "";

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
							<h1 className="text-2xl font-bold">{document.name}</h1>
							<p className="text-sm text-muted-foreground">
								{document.description || "Document Viewer"}
								{document.projectName && ` • ${document.projectName}`}
							</p>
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
							<CardTitle className="truncate">{document.name}</CardTitle>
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
					<div className={`border rounded-lg overflow-hidden bg-muted/50 ${isFullscreen ? 'h-full' : 'h-[calc(100vh-300px)]'} relative`}>
						{!documentUrl ? (
							<div className="flex flex-col items-center justify-center h-full p-8 text-center">
								<Icon icon="solar:file-remove-bold-duotone" className="h-16 w-16 text-muted-foreground mb-4" />
								<Text className="text-muted-foreground mb-4">
									Document file data not available.
								</Text>
								<Button onClick={handleGoBack}>Go Back</Button>
							</div>
						) : fileType.startsWith('image/') ? (
							<img
								src={documentUrl}
								alt={document.name}
								className="w-full h-full object-contain"
								onError={(e) => {
									console.error('Error loading image:', e);
									toast.error('Failed to load image. Please try downloading instead.');
								}}
							/>
						) : fileType === 'application/pdf' || document.name.toLowerCase().endsWith('.pdf') ? (
							<iframe
								src={documentUrl}
								className="w-full h-full border-0"
								title={document.name}
								onError={() => {
									toast.error('Failed to load PDF. Please try downloading instead.');
								}}
							/>
						) : fileType.startsWith('text/') || document.name.toLowerCase().match(/\.(txt|csv|json|xml|html|css|js|md|log)$/i) ? (
							<div className="h-full overflow-auto p-4">
								<iframe
									src={documentUrl}
									className="w-full h-full border-0"
									title={document.name}
									onError={() => {
										fetch(documentUrl)
											.then(res => res.text())
											.then(text => {
												const iframe = document.querySelector(`iframe[title="${document.name}"]`) as HTMLIFrameElement;
												if (iframe && iframe.contentDocument) {
													iframe.contentDocument.open();
													iframe.contentDocument.write(`<pre style="padding: 20px; font-family: monospace; white-space: pre-wrap; background: white; color: #333;">${text.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>`);
													iframe.contentDocument.close();
												}
											})
											.catch(() => {
												toast.error('Failed to load file. Please try downloading instead.');
											});
									}}
								/>
							</div>
						) : fileType.includes('video/') || document.name.toLowerCase().match(/\.(mp4|webm|ogg|avi|mov|wmv|flv)$/i) ? (
							<div className="h-full flex items-center justify-center p-4">
								<video
									src={documentUrl}
									controls
									className="max-w-full max-h-full"
									onError={() => {
										toast.error('Failed to load video. Please try downloading instead.');
									}}
								>
									Your browser does not support the video tag.
								</video>
							</div>
						) : fileType.includes('audio/') || document.name.toLowerCase().match(/\.(mp3|wav|ogg|aac|flac|m4a)$/i) ? (
							<div className="h-full flex items-center justify-center p-8">
								<div className="text-center w-full">
									<Icon icon="solar:music-note-bold-duotone" className="h-16 w-16 text-muted-foreground mb-4 mx-auto" />
									<audio
										src={documentUrl}
										controls
										className="w-full max-w-md mx-auto mb-4"
										onError={() => {
											toast.error('Failed to load audio. Please try downloading instead.');
										}}
									>
										Your browser does not support the audio tag.
									</audio>
									<Text className="text-muted-foreground">{document.name}</Text>
								</div>
							</div>
						) : fileType.includes('application/zip') || fileType.includes('application/x-rar') || 
						    document.name.toLowerCase().match(/\.(zip|rar|7z|tar|gz)$/i) ? (
							<div className="flex flex-col items-center justify-center h-full p-8 text-center">
								<Icon icon="solar:archive-bold-duotone" className="h-16 w-16 text-muted-foreground mb-4" />
								<Text className="text-muted-foreground mb-2">
									Archive file preview not available.
								</Text>
								<Text variant="body2" className="text-muted-foreground mb-4">
									File Type: {document.fileType || "Archive"} • Size: {document.fileSize || "Unknown"}
								</Text>
								<Button onClick={handleDownload} size="lg">
									<Icon icon="solar:download-bold-duotone" className="mr-2 h-5 w-5" />
									Download Archive
								</Button>
							</div>
						) : fileType.includes('word') || fileType.includes('excel') || fileType.includes('spreadsheet') || 
						    fileType.includes('powerpoint') || fileType.includes('presentation') ||
						    document.name.toLowerCase().match(/\.(doc|docx|xls|xlsx|ppt|pptx|odt|ods|odp)$/i) ? (
							<div className="flex flex-col items-center justify-center h-full p-8 text-center">
								<Icon icon="solar:file-check-bold-duotone" className="h-16 w-16 text-muted-foreground mb-4" />
								<Text className="text-muted-foreground mb-2">
									Office document preview not available.
								</Text>
								<Text variant="body2" className="text-muted-foreground mb-4">
									File Type: {document.fileType || "Office Document"} • Size: {document.fileSize || "Unknown"}
								</Text>
								<Button onClick={handleDownload} size="lg">
									<Icon icon="solar:download-bold-duotone" className="mr-2 h-5 w-5" />
									Download Document
								</Button>
							</div>
						) : (
							// Try to display in iframe for other file types
							<div className="h-full">
								<iframe
									src={documentUrl}
									className="w-full h-full border-0"
									title={document.name}
									onError={() => {
										// If iframe fails, show download option
										const iframe = document.querySelector(`iframe[title="${document.name}"]`) as HTMLIFrameElement;
										if (iframe && iframe.parentElement) {
											iframe.parentElement.innerHTML = `
												<div class="flex flex-col items-center justify-center h-full p-8 text-center">
													<svg class="h-16 w-16 text-muted-foreground mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
														<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
													</svg>
													<p class="text-muted-foreground mb-2">Preview not available for this file type.</p>
													<p class="text-sm text-muted-foreground mb-4">File Type: ${document.fileType || "Unknown"} • Size: ${document.fileSize || "Unknown"}</p>
												</div>
											`;
										}
									}}
								/>
							</div>
						)}
						
						{/* Always visible download button overlay for all file types */}
						<div className="absolute bottom-4 right-4">
							<Button 
								onClick={handleDownload} 
								size="lg"
								className="shadow-lg"
								title={`Download ${document.name}`}
							>
								<Icon icon="solar:download-bold-duotone" className="mr-2 h-5 w-5" />
								Download
							</Button>
						</div>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
