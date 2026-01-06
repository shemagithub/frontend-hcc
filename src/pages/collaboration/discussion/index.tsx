import { useState, useEffect, useRef } from "react";
import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Label } from "@/ui/label";
import { Textarea } from "@/ui/textarea";
import { Text, Title } from "@/ui/typography";
import { Avatar, AvatarFallback, AvatarImage } from "@/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Input } from "@/ui/input";
import { ScrollArea } from "@/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/ui/dropdown-menu";
import { toast } from "sonner";
import opportunityService, { type Opportunity } from "@/api/services/opportunityService";
import { useStaffInfo } from "@/store/staffStore";
import discussionService, { type Discussion, type CreateDiscussionRequest } from "@/api/services/discussionService";
import { useVoiceRecording } from "@/hooks/useVoiceRecording";
import staffAuthService from "@/api/services/staffAuthService";
import { useImageViewController } from "@/components/image-viewer";

type FilterType = "all" | "non_approved" | "approved" | "pending" | "under_review" | "rejected";

export default function OpportunityDiscussionPage() {
	const staffInfo = useStaffInfo();
	const { openViewer } = useImageViewController();
	const [selectedOpportunityId, setSelectedOpportunityId] = useState<string>("");
	const [allOpportunities, setAllOpportunities] = useState<Opportunity[]>([]);
	const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
	const [discussions, setDiscussions] = useState<Discussion[]>([]);
	const [isLoadingOpportunities, setIsLoadingOpportunities] = useState(false);
	const [isLoadingDiscussions, setIsLoadingDiscussions] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [newComment, setNewComment] = useState("");
	const [filterType, setFilterType] = useState<FilterType>("all");
	
	// File upload states
	const [selectedFile, setSelectedFile] = useState<File | null>(null);
	const [selectedImage, setSelectedImage] = useState<string | null>(null);
	const [previewUrl, setPreviewUrl] = useState<string | null>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);
	const imageInputRef = useRef<HTMLInputElement>(null);
	const messagesEndRef = useRef<HTMLDivElement>(null);
	const audioRef = useRef<HTMLAudioElement>(null);

	// User profile modal
	const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
	const [selectedUserInfo, setSelectedUserInfo] = useState<any | null>(null);
	const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
	const [isLoadingUserInfo, setIsLoadingUserInfo] = useState(false);

	// Reply/Edit/Delete/Pin states
	const [replyingTo, setReplyingTo] = useState<Discussion | null>(null);
	const [editingMessage, setEditingMessage] = useState<Discussion | null>(null);
	const [editContent, setEditContent] = useState("");

	// Voice recording hook
	const {
		isRecording,
		isPaused,
		duration,
		audioBlob,
		audioUrl,
		startRecording,
		stopRecording,
		pauseRecording,
		resumeRecording,
		clearRecording,
	} = useVoiceRecording();

	// Load all opportunities
	const loadOpportunities = async () => {
		try {
			setIsLoadingOpportunities(true);
			// Use includeAll=true to get all opportunities for discussion (not filtered by user assignment)
			const response = await opportunityService.getOpportunities({ limit: 100, includeAll: true });
			
			console.log('Opportunities response:', response);
			
			// Handle different response formats
			let opportunitiesData: Opportunity[] = [];
			
			if (response) {
				if (response.success && response.data && Array.isArray(response.data)) {
					opportunitiesData = response.data;
				} else if (Array.isArray(response)) {
					opportunitiesData = response;
				} else if (response.data && Array.isArray(response.data)) {
					opportunitiesData = response.data;
				}
			}
			
			console.log('Processed opportunities:', opportunitiesData);
			
			if (opportunitiesData.length > 0) {
				setAllOpportunities(opportunitiesData);
				applyFilter(opportunitiesData, filterType);
			} else {
				console.warn('No opportunities found in response');
				setAllOpportunities([]);
				setOpportunities([]);
			}
		} catch (error: any) {
			console.error('Error loading opportunities:', error);
			toast.error(error.message || 'Failed to load opportunities');
			setAllOpportunities([]);
			setOpportunities([]);
		} finally {
			setIsLoadingOpportunities(false);
		}
	};

	// Apply filter to opportunities
	const applyFilter = (opps: Opportunity[], filter: FilterType) => {
		let filtered: Opportunity[];

		switch (filter) {
			case "non_approved":
				filtered = opps.filter((opp) => opp.decision !== 'approved');
				break;
			case "approved":
				filtered = opps.filter((opp) => opp.decision === 'approved');
				break;
			case "pending":
				filtered = opps.filter((opp) => opp.decision === 'pending');
				break;
			case "under_review":
				filtered = opps.filter((opp) => opp.decision === 'under_review');
				break;
			case "rejected":
				filtered = opps.filter((opp) => opp.decision === 'rejected');
				break;
			default:
				filtered = opps;
		}

		setOpportunities(filtered);
		
		// Clear selection if selected opportunity is not in filtered list
		if (selectedOpportunityId) {
			const isStillAvailable = filtered.some(
				(opp) => opp.dbId?.toString() === selectedOpportunityId || opp.id?.toString() === selectedOpportunityId
			);
			if (!isStillAvailable) {
				setSelectedOpportunityId("");
				setDiscussions([]);
			}
		}
	};

	// Handle filter change
	const handleFilterChange = (filter: FilterType) => {
		setFilterType(filter);
		applyFilter(allOpportunities, filter);
	};

	// Load discussions for selected opportunity
	const loadDiscussions = async (opportunityId: string, silent = false) => {
		if (!opportunityId || opportunityId === "__none__") {
			setDiscussions([]);
			return;
		}

		try {
			// Only show loading indicator if not a silent refresh (polling)
			if (!silent) {
				setIsLoadingDiscussions(true);
			}
			
			// Get the database ID from all opportunities (not filtered)
			const selectedOpp = allOpportunities.find(
				(opp) => (opp.id === opportunityId) || (opp.dbId?.toString() === opportunityId)
			);
			
			if (!selectedOpp) {
				console.warn('Selected opportunity not found for ID:', opportunityId);
				setDiscussions([]);
				return;
			}

			// Use dbId if available, otherwise use the id
			const opportunityDbId = selectedOpp.dbId || parseInt(opportunityId);
			
			if (!opportunityDbId || isNaN(opportunityDbId)) {
				console.warn('Invalid opportunity DB ID:', opportunityDbId);
				setDiscussions([]);
				return;
			}

			if (!silent) {
				console.log('📥 Loading discussions for opportunity ID:', opportunityDbId);
			}
			const response = await discussionService.getDiscussions({ opportunityId: opportunityDbId });
			
			if (!silent) {
				console.log('📥 Discussions response:', response);
			}
			
			if (response && response.success && response.data) {
				const newDiscussions = response.data;
				if (!silent) {
					console.log('✅ Loaded discussions:', newDiscussions.length);
				}
				
				// Only update if discussions have changed (to avoid unnecessary re-renders)
				setDiscussions(prevDiscussions => {
					// Compare by checking if lengths differ or if any discussion IDs are different
					if (prevDiscussions.length !== newDiscussions.length) {
						return newDiscussions;
					}
					
					// Check if any discussion is new or updated
					const prevIds = new Set(prevDiscussions.map(d => d.dbId || d.id));
					const newIds = new Set(newDiscussions.map(d => d.dbId || d.id));
					
					if (prevIds.size !== newIds.size || 
						Array.from(prevIds).some(id => !newIds.has(id)) ||
						Array.from(newIds).some(id => !prevIds.has(id))) {
						return newDiscussions;
					}
					
					// Check for updated discussions (by comparing updatedAt)
					const hasUpdates = newDiscussions.some(newDisc => {
						const prevDisc = prevDiscussions.find(p => (p.dbId || p.id) === (newDisc.dbId || newDisc.id));
						return !prevDisc || prevDisc.updatedAt !== newDisc.updatedAt;
					});
					
					return hasUpdates ? newDiscussions : prevDiscussions;
				});
			} else if (response && Array.isArray(response)) {
				// Handle case where response is directly an array
				if (!silent) {
					console.log('✅ Loaded discussions (array):', response.length);
				}
				setDiscussions(response);
			} else if (response && response.data && Array.isArray(response.data)) {
				if (!silent) {
					console.log('✅ Loaded discussions (data array):', response.data.length);
				}
				setDiscussions(response.data);
			} else {
				if (!silent) {
					console.warn('⚠️ Unexpected response format:', response);
				}
				setDiscussions([]);
			}
		} catch (error: any) {
			if (!silent) {
				console.error('❌ Error loading discussions:', error);
				toast.error(error.message || 'Failed to load discussions');
			}
			// Don't clear discussions on silent refresh errors to avoid flickering
			if (!silent) {
				setDiscussions([]);
			}
		} finally {
			if (!silent) {
				setIsLoadingDiscussions(false);
			}
		}
	};

	// Scroll to bottom when new messages arrive
	useEffect(() => {
		if (messagesEndRef.current) {
			messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
		}
	}, [discussions]);

	// Debug: Log discussions when they change
	useEffect(() => {
		console.log('📋 Discussions state updated:', {
			count: discussions.length,
			discussions: discussions.map(d => ({
				id: d.id,
				dbId: d.dbId,
				opportunityId: d.opportunityId,
				content: d.content?.substring(0, 30),
				messageType: d.messageType,
				authorName: d.authorName
			}))
		});
	}, [discussions]);

	useEffect(() => {
		loadOpportunities();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	useEffect(() => {
		if (allOpportunities.length > 0) {
			applyFilter(allOpportunities, filterType);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [filterType, allOpportunities.length]);

	// Auto-refresh discussions every 3 seconds when an opportunity is selected
	useEffect(() => {
		if (!selectedOpportunityId || selectedOpportunityId === "__none__") {
			setDiscussions([]);
			return;
		}

		// Load immediately (with loading indicator)
		loadDiscussions(selectedOpportunityId, false);

		// Set up polling interval (every 3 seconds) - silent refresh
		const intervalId = setInterval(() => {
			loadDiscussions(selectedOpportunityId, true);
		}, 3000);

		// Cleanup interval on unmount or when opportunity changes
		return () => {
			clearInterval(intervalId);
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [selectedOpportunityId]);

	// Handle file selection
	const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;

		// Check file size (200MB max)
		const maxSize = 200 * 1024 * 1024;
		if (file.size > maxSize) {
			toast.error("File size exceeds 200MB limit");
			return;
		}

		setSelectedFile(file);
		
		// If it's an image, create preview
		if (file.type.startsWith('image/')) {
			const reader = new FileReader();
			reader.onload = (e) => {
				setSelectedImage(e.target?.result as string);
				setPreviewUrl(e.target?.result as string);
			};
			reader.readAsDataURL(file);
		} else {
			setSelectedImage(null);
			setPreviewUrl(null);
		}
	};

	// Handle image selection
	const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;

		// Check if it's an image
		if (!file.type.startsWith('image/')) {
			toast.error("Please select an image file");
			return;
		}

		// Check file size (50MB max for images)
		const maxSize = 50 * 1024 * 1024;
		if (file.size > maxSize) {
			toast.error("Image size exceeds 50MB limit");
			return;
		}

		setSelectedFile(file);
		const reader = new FileReader();
		reader.onload = (e) => {
			setSelectedImage(e.target?.result as string);
			setPreviewUrl(e.target?.result as string);
		};
		reader.readAsDataURL(file);
	};

	// Convert file to base64
	const convertFileToBase64 = (file: File): Promise<string> => {
		return new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onload = () => {
				if (typeof reader.result === 'string') {
					resolve(reader.result);
				} else {
					reject(new Error('Failed to convert file to base64'));
				}
			};
			reader.onerror = () => reject(new Error('Failed to read file'));
			reader.readAsDataURL(file);
		});
	};

	// Format duration for voice notes
	const formatDuration = (seconds: number) => {
		const mins = Math.floor(seconds / 60);
		const secs = seconds % 60;
		return `${mins}:${secs.toString().padStart(2, '0')}`;
	};

	// Handle sending voice note
	const handleSendVoiceNote = async () => {
		if (!audioBlob || !selectedOpportunityId || selectedOpportunityId === "__none__") {
			return;
		}

		if (!staffInfo.id) {
			toast.error("User information not available. Please refresh the page.");
			return;
		}

		try {
			setIsSubmitting(true);
			
			// Convert audio blob to base64
			const base64Audio = await convertFileToBase64(new File([audioBlob], 'voice.webm', { type: 'audio/webm' }));
			
			// Get the database ID from all opportunities
			const selectedOpp = allOpportunities.find(
				(opp) => (opp.id === selectedOpportunityId) || (opp.dbId?.toString() === selectedOpportunityId)
			);
			
			if (!selectedOpp) {
				toast.error("Selected opportunity not found");
				return;
			}

			const opportunityDbId = selectedOpp.dbId || parseInt(selectedOpportunityId);
			
			if (!opportunityDbId || isNaN(opportunityDbId)) {
				toast.error("Invalid opportunity ID");
				return;
			}

			const discussionData: CreateDiscussionRequest = {
				opportunityId: opportunityDbId,
				content: "Voice note",
				messageType: 'voice',
				fileData: base64Audio,
				fileName: `voice_note_${Date.now()}.webm`,
				fileSize: audioBlob.size,
				fileType: 'audio/webm',
				voiceDuration: duration,
				authorId: staffInfo.id,
				authorName: staffInfo.firstName && staffInfo.lastName 
					? `${staffInfo.firstName} ${staffInfo.lastName}` 
					: staffInfo.email || "Unknown User",
			};

			const response = await discussionService.createDiscussion(discussionData);
			console.log('📥 Create voice note response:', response);
			
			if (response && response.success) {
				toast.success("Voice note sent successfully");
				clearRecording();
				
				// Reload discussions after a short delay to ensure database is updated
				setTimeout(() => {
					console.log('🔄 Reloading discussions after voice note sent...');
					loadDiscussions(selectedOpportunityId);
				}, 500);
			} else {
				toast.error(response?.message || "Failed to send voice note");
			}
		} catch (error: any) {
			console.error("Error sending voice note:", error);
			toast.error(error.message || "Failed to send voice note");
		} finally {
			setIsSubmitting(false);
		}
	};

	// Handle submit comment with file/image/voice support
	const handleSubmitComment = async () => {
		if (!selectedOpportunityId || selectedOpportunityId === "__none__") {
			toast.error("Please select an opportunity first");
			return;
		}

		if (!staffInfo.id) {
			toast.error("User information not available. Please refresh the page.");
			return;
		}

		// Determine message type
		let messageType: 'text' | 'image' | 'file' | 'voice' = 'text';
		let fileData: string | undefined;
		let fileName: string | undefined;
		let fileSize: number | undefined;
		let fileType: string | undefined;

		// Check if we have a voice note first (handled separately)
		if (audioBlob) {
			// Voice note is handled in handleSendVoiceNote, so this shouldn't happen here
			// But we'll set it just in case
			messageType = 'voice';
		} else if (selectedImage && selectedFile) {
			// Image message
			messageType = 'image';
			fileData = selectedImage;
			fileName = selectedFile.name;
			fileSize = selectedFile.size;
			fileType = selectedFile.type;
		} else if (selectedFile && !selectedImage) {
			// File message
			messageType = 'file';
			try {
				fileData = await convertFileToBase64(selectedFile);
				fileName = selectedFile.name;
				fileSize = selectedFile.size;
				fileType = selectedFile.type;
			} catch (error) {
				toast.error("Failed to process file");
				return;
			}
		}

		// Validate that we have either content or a file
		if (!newComment.trim() && !selectedFile && !fileData) {
			toast.error("Please enter a message or attach a file");
			return;
		}

		try {
			setIsSubmitting(true);
			
			// Get the database ID from all opportunities
			const selectedOpp = allOpportunities.find(
				(opp) => (opp.id === selectedOpportunityId) || (opp.dbId?.toString() === selectedOpportunityId)
			);
			
			if (!selectedOpp) {
				toast.error("Selected opportunity not found");
				return;
			}

			const opportunityDbId = selectedOpp.dbId || parseInt(selectedOpportunityId);
			
			if (!opportunityDbId || isNaN(opportunityDbId)) {
				toast.error("Invalid opportunity ID");
				return;
			}

			const authorName = staffInfo.firstName && staffInfo.lastName 
				? `${staffInfo.firstName} ${staffInfo.lastName}` 
				: staffInfo.email || "Unknown User";

			// Determine content based on message type
			let messageContent = newComment.trim();
			if (!messageContent) {
				switch (messageType) {
					case 'image':
						messageContent = 'Image';
						break;
					case 'file':
						messageContent = fileName || 'File';
						break;
					case 'voice':
						messageContent = 'Voice note';
						break;
					default:
						messageContent = '';
				}
			}

			const discussionData: CreateDiscussionRequest = {
				opportunityId: opportunityDbId,
				content: messageContent,
				messageType,
				fileData,
				fileName,
				fileSize,
				fileType,
				authorId: staffInfo.id,
				authorName: authorName,
				authorProfileImage: staffInfo.profileImage || undefined,
				replyToId: replyingTo ? (replyingTo.dbId || parseInt(replyingTo.id)) : undefined,
			};

			console.log('📤 Sending discussion data:', {
				opportunityId: discussionData.opportunityId,
				messageType: discussionData.messageType,
				hasContent: !!discussionData.content,
				contentLength: discussionData.content?.length,
				hasFileData: !!discussionData.fileData,
				authorId: discussionData.authorId,
				authorName: discussionData.authorName
			});

			const response = await discussionService.createDiscussion(discussionData);
			console.log('📥 Create discussion response:', response);
			
			if (response && response.success) {
				toast.success("Message sent successfully");
				setNewComment("");
				setSelectedFile(null);
				setSelectedImage(null);
				setPreviewUrl(null);
				setReplyingTo(null);
				if (fileInputRef.current) fileInputRef.current.value = '';
				if (imageInputRef.current) imageInputRef.current.value = '';
				
				// Reload discussions after a short delay to ensure database is updated
				setTimeout(() => {
					console.log('🔄 Reloading discussions after message sent...');
					loadDiscussions(selectedOpportunityId);
				}, 500);
			} else {
				toast.error(response?.message || "Failed to send message");
			}
		} catch (error: any) {
			console.error("Error posting comment:", error);
			toast.error(error.message || "Failed to post message");
		} finally {
			setIsSubmitting(false);
		}
	};

	const selectedOpportunity = allOpportunities.find(
		(opp) => opp.dbId?.toString() === selectedOpportunityId || opp.id?.toString() === selectedOpportunityId
	);

	const formatDate = (dateString: string) => {
		const date = new Date(dateString);
		const now = new Date();
		const diffMs = now.getTime() - date.getTime();
		const diffMins = Math.floor(diffMs / 60000);
		const diffHours = Math.floor(diffMs / 3600000);
		const diffDays = Math.floor(diffMs / 86400000);

		if (diffMins < 1) return "Just now";
		if (diffMins < 60) return `${diffMins}m ago`;
		if (diffHours < 24) return `${diffHours}h ago`;
		if (diffDays < 7) return `${diffDays}d ago`;
		
		return date.toLocaleDateString('en-US', {
			month: 'short',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
	};

	const isCurrentUser = (authorId: number | undefined) => {
		return staffInfo.id === authorId;
	};

	// Handle profile image click
	const handleProfileClick = async (userId: number) => {
		setSelectedUserId(userId);
		setIsProfileModalOpen(true);
		setIsLoadingUserInfo(true);
		
		try {
			const userInfo = await staffAuthService.getStaffById(userId);
			setSelectedUserInfo(userInfo);
		} catch (error) {
			console.error('Error loading user info:', error);
			toast.error('Failed to load user information');
		} finally {
			setIsLoadingUserInfo(false);
		}
	};

	// Handle reply
	const handleReply = (discussion: Discussion) => {
		setReplyingTo(discussion);
		setEditingMessage(null);
	};

	// Handle edit
	const handleEdit = (discussion: Discussion) => {
		setEditingMessage(discussion);
		setEditContent(discussion.content || '');
		setReplyingTo(null);
	};

	// Handle save edit
	const handleSaveEdit = async () => {
		if (!editingMessage || !editContent.trim()) return;

		try {
			setIsSubmitting(true);
			const response = await discussionService.editDiscussion(
				editingMessage.dbId || parseInt(editingMessage.id),
				editContent.trim()
			);

			if (response.success) {
				toast.success("Message updated successfully");
				setEditingMessage(null);
				setEditContent("");
				loadDiscussions(selectedOpportunityId);
			} else {
				toast.error(response.message || "Failed to update message");
			}
		} catch (error: any) {
			console.error("Error updating message:", error);
			toast.error(error.message || "Failed to update message");
		} finally {
			setIsSubmitting(false);
		}
	};

	// Handle delete/unsend
	const handleDelete = async (discussion: Discussion) => {
		if (!window.confirm("Are you sure you want to delete this message? This action cannot be undone.")) return;

		try {
			setIsSubmitting(true);
			const response = await discussionService.deleteDiscussion(
				discussion.dbId || parseInt(discussion.id),
				staffInfo.id
			);

			if (response.success) {
				toast.success("Message deleted successfully");
				loadDiscussions(selectedOpportunityId);
			} else {
				toast.error(response.message || "Failed to delete message");
			}
		} catch (error: any) {
			console.error("Error deleting message:", error);
			toast.error(error.message || "Failed to delete message");
		} finally {
			setIsSubmitting(false);
		}
	};

	// Handle pin/unpin
	const handlePin = async (discussion: Discussion) => {
		try {
			setIsSubmitting(true);
			const response = await discussionService.pinDiscussion(
				discussion.dbId || parseInt(discussion.id),
				!discussion.isPinned,
				staffInfo.id
			);

			if (response.success) {
				toast.success(discussion.isPinned ? "Message unpinned" : "Message pinned");
				loadDiscussions(selectedOpportunityId);
			} else {
				toast.error(response.message || "Failed to pin/unpin message");
			}
		} catch (error: any) {
			console.error("Error pinning message:", error);
			toast.error(error.message || "Failed to pin/unpin message");
		} finally {
			setIsSubmitting(false);
		}
	};

	// Cancel reply/edit
	const handleCancelReply = () => {
		setReplyingTo(null);
		setEditingMessage(null);
		setEditContent("");
	};

	// Find discussion by ID for replies
	const findDiscussionById = (id: number | null | undefined): Discussion | null => {
		if (!id) return null;
		return discussions.find(d => d.dbId === id || parseInt(d.id) === id) || null;
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<Title as="h1" className="text-3xl font-bold">
						Opportunity Discussions
					</Title>
					<Text className="text-muted-foreground">
						Discuss and collaborate on opportunities with your team
					</Text>
				</div>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				{/* Left Sidebar - Opportunity Selection */}
				<div className="lg:col-span-1">
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Icon icon="solar:target-bold-duotone" size={20} />
								Select Opportunity
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
							{/* Filter Options */}
							<div className="space-y-2">
								<Label htmlFor="filter-type">Filter Opportunities</Label>
								<Select
									value={filterType}
									onValueChange={(value) => handleFilterChange(value as FilterType)}
									disabled={isLoadingOpportunities}
								>
									<SelectTrigger id="filter-type">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="all">All Opportunities</SelectItem>
										<SelectItem value="non_approved">Non-Approved</SelectItem>
										<SelectItem value="approved">Approved</SelectItem>
										<SelectItem value="pending">Pending</SelectItem>
										<SelectItem value="under_review">Under Review</SelectItem>
										<SelectItem value="rejected">Rejected</SelectItem>
									</SelectContent>
								</Select>
							</div>

							{/* Opportunity Selection */}
							<div className="space-y-2">
								<Label htmlFor="opportunity-select">Select Opportunity</Label>
								<Select
									value={selectedOpportunityId || "__none__"}
									onValueChange={(value) => setSelectedOpportunityId(value === "__none__" ? "" : value)}
									disabled={isLoadingOpportunities}
								>
								<SelectTrigger>
									<SelectValue placeholder={isLoadingOpportunities ? "Loading..." : "Select an opportunity"} />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="__none__">Select an opportunity</SelectItem>
									{isLoadingOpportunities ? (
										<div className="px-2 py-1.5 text-sm text-muted-foreground flex items-center gap-2">
											<Icon icon="solar:loading-bold-duotone" className="h-4 w-4 animate-spin" />
											Loading opportunities...
										</div>
									) : opportunities.length === 0 ? (
										<div className="px-2 py-1.5 text-sm text-muted-foreground">
											{filterType === "all" 
												? "No opportunities available"
												: `No ${filterType.replace('_', ' ')} opportunities available`}
										</div>
									) : (
										opportunities.map((opp) => {
											const oppId = opp.dbId?.toString() || opp.id?.toString();
											if (!oppId) return null;
											return (
												<SelectItem key={oppId} value={oppId}>
													<div className="flex flex-col">
														<span className="font-medium">{opp.name}</span>
														<span className="text-xs text-muted-foreground">
															{opp.client} • {opp.status} • {opp.decision}
														</span>
													</div>
												</SelectItem>
											);
										})
									)}
								</SelectContent>
							</Select>

								{selectedOpportunity && (
									<div className="p-4 bg-muted/50 rounded-lg space-y-2">
										<Text className="font-semibold">{selectedOpportunity.name}</Text>
										<Text variant="body2" className="text-muted-foreground">
											<strong>Client:</strong> {selectedOpportunity.client}
										</Text>
										<Text variant="body2" className="text-muted-foreground">
											<strong>Department:</strong> {selectedOpportunity.department}
										</Text>
										<Text variant="body2" className="text-muted-foreground">
											<strong>Value:</strong> {selectedOpportunity.value ? `$${selectedOpportunity.value.toLocaleString()}` : "N/A"}
										</Text>
										{selectedOpportunity.description && (
											<Text variant="body2" className="text-muted-foreground line-clamp-2">
												<strong>Description:</strong> {selectedOpportunity.description}
											</Text>
										)}
										<div className="flex gap-2 mt-2 flex-wrap">
											<Badge variant={selectedOpportunity.status === 'won' ? 'default' : 'secondary'}>
												Status: {selectedOpportunity.status}
											</Badge>
											<Badge 
												variant={
													selectedOpportunity.decision === 'approved' 
														? 'default' 
														: selectedOpportunity.decision === 'rejected'
														? 'destructive'
														: selectedOpportunity.decision === 'under_review'
														? 'warning'
														: 'outline'
												}
											>
												Decision: {selectedOpportunity.decision}
											</Badge>
											{selectedOpportunity.urgency && (
												<Badge variant="outline">
													Urgency: {selectedOpportunity.urgency}
												</Badge>
											)}
										</div>
									</div>
								)}
								{opportunities.length === 0 && !isLoadingOpportunities && (
									<div className="p-4 bg-muted/30 rounded-lg text-center">
										<Icon icon="solar:info-circle-bold-duotone" className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
										<Text variant="body2" className="text-muted-foreground">
											{filterType === "all" 
												? "No opportunities available"
												: `No ${filterType.replace('_', ' ')} opportunities available`}
										</Text>
									</div>
								)}
							</div>
							</div>
						</CardContent>
					</Card>
				</div>

				{/* Right Side - WhatsApp-like Chat Interface */}
				<div className="lg:col-span-2">
					<Card className="flex flex-col h-[calc(100vh-200px)]">
						{/* Chat Header */}
						<CardHeader className="border-b pb-3">
							<div className="flex items-center justify-between">
								<div className="flex items-center gap-3">
									<Avatar className="h-10 w-10">
										<AvatarImage src={selectedOpportunity?.name} />
										<AvatarFallback>
											{selectedOpportunity?.name?.charAt(0) || "O"}
										</AvatarFallback>
									</Avatar>
									<div>
										<CardTitle className="text-lg">
											{selectedOpportunity ? selectedOpportunity.name : "Select an opportunity"}
										</CardTitle>
										<Text variant="body2" className="text-muted-foreground text-xs">
											{selectedOpportunity ? `${discussions.length} messages` : ""}
										</Text>
									</div>
								</div>
							</div>
						</CardHeader>

						{/* Chat Messages Area */}
						<CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
							{!selectedOpportunityId ? (
								<div className="flex-1 flex items-center justify-center">
									<div className="text-center">
										<Icon icon="solar:chat-square-call-bold-duotone" className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
										<Text className="text-muted-foreground">
											Please select an opportunity to start chatting
										</Text>
									</div>
								</div>
							) : (
								<>
									{/* Messages List */}
									<ScrollArea className="flex-1 p-4">
										<div className="space-y-2">
											{isLoadingDiscussions ? (
												<div className="flex items-center justify-center py-8">
													<Icon icon="solar:loading-bold-duotone" className="h-8 w-8 animate-spin" />
												</div>
											) : discussions.length === 0 ? (
												<div className="text-center py-8">
													<Icon icon="solar:chat-square-call-bold-duotone" className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
													<Text className="text-muted-foreground">No messages yet. Start the conversation!</Text>
												</div>
											) : (
												<>
													{/* Debug: Show discussions count */}
													{process.env.NODE_ENV === 'development' && (
														<div className="text-xs text-muted-foreground mb-2 px-2">
															Debug: {discussions.length} message(s) loaded
														</div>
													)}
													{discussions.map((discussion, index) => {
													const isMe = isCurrentUser(discussion.authorId);
													const discussionKey = discussion.dbId || discussion.id || `discussion-${index}`;
													
													return (
														<div
															key={discussionKey}
															className={`flex gap-2 ${isMe ? 'justify-end' : 'justify-start'}`}
														>
															{!isMe && (
																<button
																	type="button"
																	onClick={(e) => {
																		e.stopPropagation();
																		if (discussion.authorProfileImage) {
																			openViewer(discussion.authorProfileImage, `${discussion.authorName}'s profile`);
																		} else {
																			handleProfileClick(discussion.authorId);
																		}
																	}}
																	className="cursor-pointer hover:opacity-80 transition-opacity"
																>
																	<Avatar className="h-8 w-8 flex-shrink-0">
																		<AvatarImage src={discussion.authorProfileImage || undefined} />
																		<AvatarFallback>
																			{discussion.authorName?.charAt(0) || "U"}
																		</AvatarFallback>
																	</Avatar>
																</button>
															)}
															<div className={`flex flex-col max-w-[70%] ${isMe ? 'items-end' : 'items-start'}`}>
																{!isMe && (
																	<button
																		type="button"
																		onClick={() => handleProfileClick(discussion.authorId)}
																		className="cursor-pointer hover:underline"
																	>
																		<Text className="text-xs font-semibold mb-1 px-2">
																			{discussion.authorName || "Unknown User"}
																		</Text>
																	</button>
																)}
																<div className="group relative">
																	{discussion.isPinned && (
																		<div className="absolute -top-2 -left-2 z-10 bg-primary/20 rounded-full p-1">
																			<Icon icon="solar:pin-bold-duotone" className="h-4 w-4 text-primary" />
																		</div>
																	)}
																	<div
																		className={`rounded-2xl px-4 py-2 ${
																			isMe
																				? 'bg-primary text-primary-foreground rounded-br-sm'
																				: 'bg-muted text-foreground rounded-bl-sm'
																		}`}
																	>
																		{/* Reply Preview */}
																		{discussion.replyToId && (
																			<div className={`mb-2 p-2 rounded-lg border-l-2 ${
																				isMe ? 'bg-primary/20 border-primary/50' : 'bg-muted/50 border-muted-foreground/30'
																			}`}>
																				{(() => {
																					const repliedTo = findDiscussionById(discussion.replyToId);
																					return repliedTo ? (
																						<>
																							<Text className="text-xs opacity-70 font-semibold">
																								Replying to {repliedTo.authorName}
																							</Text>
																							<Text className="text-xs opacity-60 line-clamp-1 mt-1">
																								{repliedTo.content || (repliedTo.messageType === 'image' ? 'Image' : repliedTo.messageType === 'file' ? repliedTo.fileName : 'Voice note')}
																							</Text>
																						</>
																					) : null;
																				})()}
																			</div>
																		)}
																	{/* Message Content Based on Type */}
																	{discussion.messageType === 'image' && discussion.fileData ? (
																		<div className="space-y-2">
																			<img
																				src={discussion.fileData}
																				alt={discussion.fileName || "Image"}
																				className="max-w-full h-auto rounded-lg max-h-64 object-contain cursor-pointer hover:opacity-90 transition-opacity"
																				onClick={(e) => {
																					e.stopPropagation();
																					openViewer(discussion.fileData!, discussion.fileName || "Image");
																				}}
																			/>
																			{discussion.content && discussion.content !== 'Image' && (
																				<Text className="text-sm whitespace-pre-wrap break-words">
																					{discussion.content}
																				</Text>
																			)}
																		</div>
																	) : discussion.messageType === 'voice' && discussion.fileData ? (
																		<div className="flex items-center gap-3">
																			<Button
																				variant="ghost"
																				size="sm"
																				className="h-10 w-10 rounded-full"
																				onClick={() => {
																					if (audioRef.current) {
																						audioRef.current.src = discussion.fileData || '';
																						audioRef.current.play();
																					}
																				}}
																			>
																				<Icon icon="solar:play-bold-duotone" size={20} />
																			</Button>
																			<div className="flex-1">
																				<Text className="text-sm font-medium">Voice note</Text>
																				{discussion.voiceDuration && (
																					<Text className="text-xs opacity-80">
																						{formatDuration(discussion.voiceDuration)}
																					</Text>
																				)}
																			</div>
																		</div>
																	) : discussion.messageType === 'file' && discussion.fileData ? (
																		<div className="flex items-center gap-3">
																			<Icon icon="solar:document-bold-duotone" size={24} />
																			<div className="flex-1 min-w-0">
																				<Text className="text-sm font-medium truncate">
																					{discussion.fileName || "File"}
																				</Text>
																				{discussion.fileSize && (
																					<Text className="text-xs opacity-80">
																						{(discussion.fileSize / 1024 / 1024).toFixed(2)} MB
																					</Text>
																				)}
																			</div>
																			<Button
																				variant="ghost"
																				size="sm"
																				onClick={() => {
																					const link = document.createElement('a');
																					link.href = discussion.fileData || '';
																					link.download = discussion.fileName || 'file';
																					link.click();
																				}}
																			>
																				<Icon icon="solar:download-bold-duotone" size={16} />
																			</Button>
																		</div>
																	) : (
																		<Text className="text-sm whitespace-pre-wrap break-words">
																			{discussion.content || '(No content)'}
																		</Text>
																	)}
																	{discussion.isEdited && (
																		<Text className="text-xs opacity-60 mt-1 italic">
																			(edited)
																		</Text>
																	)}
																	</div>
																</div>
																<div className="flex items-center justify-between mt-1 px-2">
																	<Text className="text-xs text-muted-foreground">
																		{formatDate(discussion.createdAt || discussion.timestamp || new Date().toISOString())}
																	</Text>
																	<DropdownMenu>
																		<DropdownMenuTrigger asChild>
																			<Button 
																				variant="ghost" 
																				size="sm" 
																				className="h-7 w-7 p-0 opacity-60 hover:opacity-100 transition-opacity"
																				onClick={(e) => e.stopPropagation()}
																			>
																				<Icon icon="solar:menu-dots-bold-duotone" size={16} />
																			</Button>
																		</DropdownMenuTrigger>
																		<DropdownMenuContent align={isMe ? "end" : "start"} className="w-48">
																			{/* Reply - Available for all users */}
																			<DropdownMenuItem 
																				onClick={(e) => {
																					e.stopPropagation();
																					handleReply(discussion);
																				}}
																				className="cursor-pointer"
																			>
																				<Icon icon="solar:reply-bold-duotone" className="mr-2 h-4 w-4" />
																				<span>Reply</span>
																			</DropdownMenuItem>
																			
																			{/* Pin/Unpin - Available for all users */}
																			<DropdownMenuItem 
																				onClick={(e) => {
																					e.stopPropagation();
																					handlePin(discussion);
																				}}
																				className="cursor-pointer"
																			>
																				<Icon 
																					icon={discussion.isPinned ? "solar:pin-slash-bold-duotone" : "solar:pin-bold-duotone"} 
																					className="mr-2 h-4 w-4" 
																				/>
																				<span>{discussion.isPinned ? "Unpin message" : "Pin message"}</span>
																			</DropdownMenuItem>
																			
																			{/* Edit - Only for message owner */}
																			{isMe && (
																				<DropdownMenuItem 
																					onClick={(e) => {
																						e.stopPropagation();
																						handleEdit(discussion);
																					}}
																					className="cursor-pointer"
																				>
																					<Icon icon="solar:edit-bold-duotone" className="mr-2 h-4 w-4" />
																					<span>Edit message</span>
																				</DropdownMenuItem>
																			)}
																			
																			{/* Delete/Unsend - Only for message owner */}
																			{isMe && (
																				<DropdownMenuItem 
																					onClick={(e) => {
																						e.stopPropagation();
																						handleDelete(discussion);
																					}}
																					className="cursor-pointer text-destructive focus:text-destructive"
																				>
																					<Icon icon="solar:trash-bin-trash-bold-duotone" className="mr-2 h-4 w-4" />
																					<span>Delete message</span>
																				</DropdownMenuItem>
																			)}
																		</DropdownMenuContent>
																	</DropdownMenu>
																</div>
															</div>
															{isMe && (
																<Avatar className="h-8 w-8 flex-shrink-0">
																	<AvatarImage src={staffInfo.profileImage || undefined} />
																	<AvatarFallback>
																		{staffInfo.firstName?.[0] || staffInfo.email?.[0] || "U"}
																	</AvatarFallback>
																</Avatar>
															)}
														</div>
													);
													})}
												</>
											)}
											<div ref={messagesEndRef} />
										</div>
									</ScrollArea>

									{/* Voice Note Preview */}
									{(isRecording || audioBlob) && (
										<div className="border-t p-3 bg-muted/50">
											<div className="flex items-center justify-between">
												<div className="flex items-center gap-3">
													{isRecording ? (
														<>
															<Button
																variant="ghost"
																size="sm"
																onClick={isPaused ? resumeRecording : pauseRecording}
																className="h-10 w-10 rounded-full"
															>
																<Icon icon={isPaused ? "solar:play-bold-duotone" : "solar:pause-bold-duotone"} size={20} />
															</Button>
															<div className="flex-1">
																<Text className="text-sm font-medium">Recording...</Text>
																<Text className="text-xs text-muted-foreground">{formatDuration(duration)}</Text>
															</div>
															<Button
																variant="ghost"
																size="sm"
																onClick={stopRecording}
																className="h-10 w-10 rounded-full text-destructive"
															>
																<Icon icon="solar:stop-bold-duotone" size={20} />
															</Button>
														</>
													) : audioBlob ? (
														<>
															<Button
																variant="ghost"
																size="sm"
																onClick={() => {
																	if (audioRef.current && audioUrl) {
																		audioRef.current.src = audioUrl;
																		audioRef.current.play();
																	}
																}}
																className="h-10 w-10 rounded-full"
															>
																<Icon icon="solar:play-bold-duotone" size={20} />
															</Button>
															<div className="flex-1">
																<Text className="text-sm font-medium">Voice note ({formatDuration(duration)})</Text>
															</div>
															<Button
																variant="ghost"
																size="sm"
																onClick={clearRecording}
																className="h-10 w-10 rounded-full"
															>
																<Icon icon="solar:close-circle-bold-duotone" size={20} />
															</Button>
															<Button
																size="sm"
																onClick={handleSendVoiceNote}
																disabled={isSubmitting}
															>
																<Icon icon="solar:plain-2-bold-duotone" size={16} />
															</Button>
														</>
													) : null}
												</div>
											</div>
										</div>
									)}

									{/* File/Image Preview */}
									{(selectedFile || previewUrl) && !isRecording && !audioBlob && (
										<div className="border-t p-3 bg-muted/50">
											<div className="flex items-center gap-3">
												{previewUrl ? (
													<img src={previewUrl} alt="Preview" className="h-16 w-16 object-cover rounded" />
												) : selectedFile ? (
													<div className="h-16 w-16 flex items-center justify-center bg-muted rounded">
														<Icon icon="solar:document-bold-duotone" size={24} />
													</div>
												) : null}
												<div className="flex-1 min-w-0">
													<Text className="text-sm font-medium truncate">
														{selectedFile?.name || "File"}
													</Text>
													{selectedFile && (
														<Text className="text-xs text-muted-foreground">
															{(selectedFile.size / 1024 / 1024).toFixed(2)} MB
														</Text>
													)}
												</div>
												<Button
													variant="ghost"
													size="sm"
													onClick={() => {
														setSelectedFile(null);
														setSelectedImage(null);
														setPreviewUrl(null);
														if (fileInputRef.current) fileInputRef.current.value = '';
														if (imageInputRef.current) imageInputRef.current.value = '';
													}}
												>
													<Icon icon="solar:close-circle-bold-duotone" size={20} />
												</Button>
											</div>
										</div>
									)}

									{/* Reply Preview - Show above input */}
									{replyingTo && (
										<div className="border-t border-l-4 border-l-primary bg-muted/50 p-3 flex items-start justify-between gap-2">
											<div className="flex-1 min-w-0">
												<div className="flex items-center gap-2 mb-1">
													<Icon icon="solar:reply-bold-duotone" className="h-4 w-4 text-primary flex-shrink-0" />
													<Text className="text-xs font-semibold text-primary">
														Replying to {replyingTo.authorName}
													</Text>
												</div>
												<Text className="text-xs text-muted-foreground line-clamp-2">
													{replyingTo.content || 
														(replyingTo.messageType === 'image' ? '📷 Image' : 
														replyingTo.messageType === 'file' ? `📎 ${replyingTo.fileName || 'File'}` : 
														replyingTo.messageType === 'voice' ? '🎤 Voice note' : 
														'Message')}
												</Text>
											</div>
											<Button
												variant="ghost"
												size="sm"
												className="h-6 w-6 p-0 flex-shrink-0"
												onClick={handleCancelReply}
											>
												<Icon icon="solar:close-circle-bold-duotone" size={16} />
											</Button>
										</div>
									)}

									{/* Edit Preview - Show above input */}
									{editingMessage && (
										<div className="border-t border-l-4 border-l-warning bg-warning/10 p-3 flex items-start justify-between gap-2">
											<div className="flex-1 min-w-0">
												<div className="flex items-center gap-2 mb-1">
													<Icon icon="solar:edit-bold-duotone" className="h-4 w-4 text-warning flex-shrink-0" />
													<Text className="text-xs font-semibold text-warning">
														Editing message
													</Text>
												</div>
												<Text className="text-xs text-muted-foreground line-clamp-2">
													{editingMessage.content || 
														(editingMessage.messageType === 'image' ? '📷 Image' : 
														editingMessage.messageType === 'file' ? `📎 ${editingMessage.fileName || 'File'}` : 
														editingMessage.messageType === 'voice' ? '🎤 Voice note' : 
														'Message')}
												</Text>
											</div>
											<Button
												variant="ghost"
												size="sm"
												className="h-6 w-6 p-0 flex-shrink-0"
												onClick={handleCancelReply}
											>
												<Icon icon="solar:close-circle-bold-duotone" size={16} />
											</Button>
										</div>
									)}

									{/* Chat Input Area */}
									<div className="border-t p-3 bg-background">
										{editingMessage ? (
											<div className="flex items-end gap-2">
												<Textarea
													value={editContent}
													onChange={(e) => setEditContent(e.target.value)}
													placeholder="Edit your message..."
													className="min-h-[60px] resize-none flex-1"
													onKeyDown={(e) => {
														if (e.key === 'Enter' && !e.shiftKey) {
															e.preventDefault();
															handleSaveEdit();
														}
														if (e.key === 'Escape') {
															handleCancelReply();
														}
													}}
												/>
												<div className="flex flex-col gap-1">
													<Button
														size="sm"
														onClick={handleSaveEdit}
														disabled={!editContent.trim() || isSubmitting}
													>
														<Icon icon="solar:check-circle-bold-duotone" size={16} />
													</Button>
													<Button
														variant="ghost"
														size="sm"
														onClick={handleCancelReply}
													>
														<Icon icon="solar:close-circle-bold-duotone" size={16} />
													</Button>
												</div>
											</div>
										) : (
										<div className="flex items-end gap-2">
											{/* Attachment Buttons */}
											<div className="flex gap-1">
												<Button
													variant="ghost"
													size="sm"
													className="h-10 w-10 rounded-full"
													onClick={() => imageInputRef.current?.click()}
													disabled={isSubmitting || isRecording}
												>
													<Icon icon="solar:gallery-bold-duotone" size={20} />
												</Button>
												<Button
													variant="ghost"
													size="sm"
													className="h-10 w-10 rounded-full"
													onClick={() => fileInputRef.current?.click()}
													disabled={isSubmitting || isRecording}
												>
													<Icon icon="solar:document-add-bold-duotone" size={20} />
												</Button>
												<Button
													variant="ghost"
													size="sm"
													className={`h-10 w-10 rounded-full ${isRecording ? 'text-destructive' : ''}`}
													onClick={() => {
														if (isRecording) {
															stopRecording();
														} else {
															startRecording();
														}
													}}
													disabled={isSubmitting || (selectedFile !== null)}
												>
													<Icon icon={isRecording ? "solar:stop-bold-duotone" : "solar:microphone-bold-duotone"} size={20} />
												</Button>
											</div>

											{/* Hidden File Inputs */}
											<Input
												ref={fileInputRef}
												type="file"
												className="hidden"
												onChange={handleFileSelect}
												accept="*/*"
											/>
											<Input
												ref={imageInputRef}
												type="file"
												className="hidden"
												onChange={handleImageSelect}
												accept="image/*"
											/>

											{/* Message Input */}
											<div className="flex-1">
												<Textarea
													placeholder={replyingTo ? `Reply to ${replyingTo.authorName}...` : "Type a message..."}
													value={newComment}
													onChange={(e) => setNewComment(e.target.value)}
													onKeyDown={(e) => {
														if (e.key === 'Enter' && !e.shiftKey) {
															e.preventDefault();
															if (!isSubmitting && (newComment.trim() || selectedFile)) {
																handleSubmitComment();
															}
														}
														if (e.key === 'Escape' && replyingTo) {
															handleCancelReply();
														}
													}}
													rows={1}
													className="resize-none min-h-[40px] max-h-[120px]"
													disabled={isSubmitting || isRecording}
												/>
											</div>

											{/* Send Button */}
											<Button
												onClick={handleSubmitComment}
												disabled={isSubmitting || isRecording || (!newComment.trim() && !selectedFile && !audioBlob)}
												className="h-10 w-10 rounded-full"
											>
												{isSubmitting ? (
													<Icon icon="solar:loading-bold-duotone" className="h-5 w-5 animate-spin" />
												) : (
													<Icon icon="solar:plain-2-bold-duotone" size={20} />
												)}
											</Button>
										</div>
										)}
									</div>

									{/* Hidden Audio Element */}
									<audio ref={audioRef} className="hidden" />
								</>
							)}
						</CardContent>
					</Card>
				</div>
			</div>

			{/* User Profile Modal */}
			<Dialog open={isProfileModalOpen} onOpenChange={setIsProfileModalOpen}>
				<DialogContent className="max-w-md">
					<DialogHeader>
						<DialogTitle>User Profile</DialogTitle>
						<DialogDescription>
							User information and details
						</DialogDescription>
					</DialogHeader>
					{isLoadingUserInfo ? (
						<div className="flex items-center justify-center py-8">
							<Icon icon="solar:loading-bold-duotone" className="h-8 w-8 animate-spin" />
						</div>
					) : selectedUserInfo ? (
						<div className="space-y-4">
							<div className="flex items-center gap-4">
								<Avatar className="h-20 w-20">
									<AvatarImage src={selectedUserInfo.profileImage || selectedUserInfo.avatar} />
									<AvatarFallback className="text-2xl">
										{selectedUserInfo.firstName?.[0] || ""}{selectedUserInfo.lastName?.[0] || ""}
									</AvatarFallback>
								</Avatar>
								<div>
									<Text className="text-lg font-semibold">
										{selectedUserInfo.firstName} {selectedUserInfo.lastName}
									</Text>
									<Text className="text-sm text-muted-foreground">
										{selectedUserInfo.email}
									</Text>
									{selectedUserInfo.role && (
										<Badge variant="secondary" className="mt-1">
											{selectedUserInfo.role}
										</Badge>
									)}
								</div>
							</div>
							<div className="grid grid-cols-2 gap-4 pt-4 border-t">
								<div>
									<Text className="text-xs text-muted-foreground">Position</Text>
									<Text className="text-sm font-medium">{selectedUserInfo.position || "N/A"}</Text>
								</div>
								<div>
									<Text className="text-xs text-muted-foreground">Department</Text>
									<Text className="text-sm font-medium">{selectedUserInfo.departmentName || selectedUserInfo.department || "N/A"}</Text>
								</div>
								{selectedUserInfo.phone && (
									<div>
										<Text className="text-xs text-muted-foreground">Phone</Text>
										<Text className="text-sm font-medium">{selectedUserInfo.phone}</Text>
									</div>
								)}
								<div>
									<Text className="text-xs text-muted-foreground">Status</Text>
									<Badge variant={selectedUserInfo.status === 'active' ? 'default' : 'secondary'}>
										{selectedUserInfo.status || "N/A"}
									</Badge>
								</div>
							</div>
						</div>
					) : (
						<Text className="text-center py-8 text-muted-foreground">
							Failed to load user information
						</Text>
					)}
				</DialogContent>
			</Dialog>
		</div>
	);
}
