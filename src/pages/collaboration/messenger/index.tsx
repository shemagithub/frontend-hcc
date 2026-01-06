import { Icon } from "@/components/icon";
import { Avatar, AvatarFallback, AvatarImage } from "@/ui/avatar";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent } from "@/ui/card";
import { Input } from "@/ui/input";
import { ScrollArea } from "@/ui/scroll-area";
import { Text } from "@/ui/typography";
import { useState, useRef, useEffect } from "react";
import { useStaffInfo } from "@/store/staffStore";
import messengerService, { type Conversation, type Message, type StaffContact } from "@/api/services/messengerService";
import { useVoiceRecording } from "@/hooks/useVoiceRecording";
import { useWebRTC } from "@/hooks/useWebRTC";
import CallScreen from "@/components/call-screen";
import IncomingCall from "@/components/incoming-call";
import { toast } from "sonner";
import { realtimeMessagingService } from "@/services/realtimeMessagingService";

export default function Messenger() {
	const currentStaff = useStaffInfo();
	const [conversations, setConversations] = useState<Conversation[]>([]);
	const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
	const [messages, setMessages] = useState<Message[]>([]);
	const [messageInput, setMessageInput] = useState("");
	const [searchTerm, setSearchTerm] = useState("");
	const [isLoading, setIsLoading] = useState(true);
	const [isSending, setIsSending] = useState(false);
	const [showAddContact, setShowAddContact] = useState(false);
	const [allStaff, setAllStaff] = useState<StaffContact[]>([]);
	const [isLoadingStaff, setIsLoadingStaff] = useState(false);
	const [replyingTo, setReplyingTo] = useState<Message | null>(null);
	const [showMessageMenu, setShowMessageMenu] = useState<number | null>(null);
	const [showConversations, setShowConversations] = useState(true); // Mobile: show conversations by default
	const [isMobile, setIsMobile] = useState(false);
	const [showClearChatDialog, setShowClearChatDialog] = useState(false);
	const [incomingCall, setIncomingCall] = useState<{ type: 'voice' | 'video'; from: StaffContact; callId: string } | null>(null);
	const messagesEndRef = useRef<HTMLDivElement>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);
	const audioRef = useRef<HTMLAudioElement>(null);

	// Voice recording hook
	const {
		isRecording,
		isPaused,
		duration,
		audioBlob,
		audioUrl,
		error: voiceError,
		startRecording,
		stopRecording,
		pauseRecording,
		resumeRecording,
		clearRecording,
	} = useVoiceRecording();

	// WebRTC hook for calls
	const {
		callState,
		startCall: startWebRTCCall,
		answerCall,
		endCall,
		rejectCall,
		toggleMute,
		toggleVideo,
		onIncomingCall,
	} = useWebRTC();

	// Handle incoming calls
	useEffect(() => {
		const unsubscribe = onIncomingCall((call) => {
			// Find the conversation for the caller
			const callerConversation = conversations.find(
				conv => conv.participantId === call.fromUserId
			);
			
			if (callerConversation) {
				setSelectedConversation(callerConversation);
				setIncomingCall({
					type: call.callType,
					from: callerConversation.participant,
					callId: call.callId,
				});
				// Show notification
				toast.info(`Incoming ${call.callType} call from ${callerConversation.participant.firstName} ${callerConversation.participant.lastName}`, {
					duration: 10000,
				});
			} else {
				// Load staff info if conversation not found
				messengerService.getAllStaff().then(staff => {
					const caller = staff.find(s => s.id === call.fromUserId);
					if (caller) {
						setIncomingCall({
							type: call.callType,
							from: caller,
							callId: call.callId,
						});
						toast.info(`Incoming ${call.callType} call from ${caller.firstName} ${caller.lastName}`, {
							duration: 10000,
						});
					}
				}).catch(console.error);
			}
		});

		return unsubscribe;
	}, [conversations, onIncomingCall]);

	// Initialize real-time messaging service
	useEffect(() => {
		const userId = parseInt(localStorage.getItem('staffInfo') ? JSON.parse(localStorage.getItem('staffInfo')!).id : '1');
		realtimeMessagingService.init(userId);

		// Listen for new messages
		const unsubscribeNewMessage = realtimeMessagingService.onUpdate('new-message', (update) => {
			if (update.message && update.participantId) {
				// Check if this message is for the current conversation
				if (selectedConversation?.participantId === update.participantId) {
					// Add message to current conversation
					setMessages(prev => {
						// Prevent duplicates
						const exists = prev.some(msg => msg.id === update.message!.id);
						if (!exists) {
							return [...prev, update.message!];
						}
						return prev;
					});
					
					// Mark as read if conversation is active
					setTimeout(() => {
						realtimeMessagingService.markAsRead(update.participantId!);
					}, 500);
					
					// Scroll to bottom
					setTimeout(() => {
						scrollToBottom();
					}, 100);
				} else {
					// Update conversation list with new message
					setConversations(prev => {
						const conv = prev.find(c => c.participantId === update.participantId);
						if (conv) {
							// Show toast notification
							toast.info(`New message from ${conv.participant.firstName} ${conv.participant.lastName}`, {
								duration: 3000,
							});
						}
						return prev.map(conv => 
							conv.participantId === update.participantId
								? { 
									...conv, 
									lastMessage: update.message,
									lastActivity: update.message!.timestamp,
									unreadCount: conv.unreadCount + 1,
								}
								: conv
						);
					});
				}
			}
		});

		// Listen for message status updates
		const unsubscribeStatusUpdate = realtimeMessagingService.onUpdate('message-status-update', (update) => {
			if (update.participantId && update.status) {
				// Update message status in current conversation
				if (selectedConversation?.participantId === update.participantId) {
					setMessages(prev => prev.map(msg => {
						// Update status for sent messages from current user
						if (msg.senderId === userId) {
							// Only update if new status is higher priority (sent < delivered < read)
							const statusPriority: Record<string, number> = { sent: 0, delivered: 1, read: 2 };
							const currentPriority = statusPriority[msg.status] || 0;
							const newPriority = statusPriority[update.status!] || 0;
							if (newPriority > currentPriority) {
								return { ...msg, status: update.status! };
							}
						}
						return msg;
					}));
				}
			}
		});

		// Poll for status updates on sent messages in active conversation
		const statusPollInterval = setInterval(async () => {
			if (selectedConversation) {
				try {
					const messages = await messengerService.getMessages(selectedConversation.participantId);
					const sentMessages = messages.filter(msg => msg.senderId === userId);
					
					// Check for status changes
					setMessages(prev => prev.map(prevMsg => {
						const updatedMsg = sentMessages.find(m => m.id === prevMsg.id);
						if (updatedMsg && updatedMsg.status !== prevMsg.status) {
							// Status changed, update it
							return { ...prevMsg, status: updatedMsg.status };
						}
						return prevMsg;
					}));
				} catch (error) {
					console.error('Error polling for status updates:', error);
				}
			}
		}, 3000); // Check every 3 seconds

		// Listen for conversation updates
		const unsubscribeConversationUpdate = realtimeMessagingService.onUpdate('conversation-update', () => {
			// Refresh conversations list
			if (!isLoading) {
				loadConversations();
			}
		});

		return () => {
			unsubscribeNewMessage();
			unsubscribeStatusUpdate();
			unsubscribeConversationUpdate();
			clearInterval(statusPollInterval);
			realtimeMessagingService.cleanup();
		};
	}, [selectedConversation, isLoading]);

	// Update active conversation in realtime service
	useEffect(() => {
		if (selectedConversation) {
			realtimeMessagingService.setActiveConversation(selectedConversation.participantId);
			realtimeMessagingService.clearProcessedMessages();
		} else {
			realtimeMessagingService.setActiveConversation(null);
		}
	}, [selectedConversation]);

	// Load conversations on component mount
	useEffect(() => {
		loadConversations();
	}, []);

	// Load messages when conversation changes
	useEffect(() => {
		if (selectedConversation) {
			loadMessages(selectedConversation.participantId);
		}
	}, [selectedConversation]);

	// Scroll to bottom when messages change
	useEffect(() => {
		scrollToBottom();
	}, [messages]);

	// Close message menu when clicking outside
	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (showMessageMenu && !(event.target as Element).closest('.message-menu')) {
				setShowMessageMenu(null);
			}
		};

		document.addEventListener('mousedown', handleClickOutside);
		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
		};
	}, [showMessageMenu]);

	// Mobile detection and responsive behavior
	useEffect(() => {
		const checkMobile = () => {
			const mobile = window.innerWidth < 768;
			setIsMobile(mobile);
			if (mobile) {
				setShowConversations(true);
			}
		};

		checkMobile();
		window.addEventListener('resize', checkMobile);
		return () => window.removeEventListener('resize', checkMobile);
	}, []);

	// Handle conversation selection on mobile
	const handleConversationSelect = (conversation: Conversation) => {
		setSelectedConversation(conversation);
		if (isMobile) {
			setShowConversations(false);
		}
	};

	// Handle back to conversations on mobile
	const handleBackToConversations = () => {
		if (isMobile) {
			setShowConversations(true);
			setSelectedConversation(null);
		}
	};

	// Handle clear chat
	const handleClearChat = async () => {
		if (!selectedConversation) return;

		try {
			await messengerService.clearConversation(selectedConversation.participantId);
			setMessages([]);
			setShowClearChatDialog(false);
			toast.success("Chat cleared successfully", { closeButton: true });
		} catch (error: any) {
			toast.error(error.message || "Failed to clear chat", { closeButton: true });
		}
	};

	// Handle voice recording errors
	useEffect(() => {
		if (voiceError) {
			toast.error(voiceError);
		}
	}, [voiceError]);

	const loadConversations = async () => {
		try {
			setIsLoading(true);
			const data = await messengerService.getConversations();
			setConversations(data);
			if (data.length > 0 && !selectedConversation) {
				setSelectedConversation(data[0]);
			}
		} catch (error: any) {
			toast.error(error.message || "Failed to load conversations");
		} finally {
			setIsLoading(false);
		}
	};

	const loadAllStaff = async () => {
		try {
			setIsLoadingStaff(true);
			const data = await messengerService.getAllStaff();
			setAllStaff(data);
		} catch (error: any) {
			toast.error(error.message || "Failed to load staff members");
		} finally {
			setIsLoadingStaff(false);
		}
	};

	const handleAddContact = async (staff: StaffContact) => {
		try {
			// Create a new conversation with this staff member
			const newConversation: Conversation = {
				id: `conv_${staff.id}`,
				participantId: staff.id,
				participant: staff,
				lastMessage: undefined,
				unreadCount: 0,
				lastActivity: new Date().toISOString(),
			};

			// Add to conversations list
			setConversations(prev => [newConversation, ...prev]);
			
			// Select the new conversation
			setSelectedConversation(newConversation);
			
			// Close the add contact modal
			setShowAddContact(false);
			
			toast.success(`Started conversation with ${staff.firstName} ${staff.lastName}`);
		} catch (error: any) {
			toast.error(error.message || "Failed to start conversation");
		}
	};

	const downloadFile = (base64Content: string, fileName: string) => {
		try {
			// Create a temporary link element
			const link = document.createElement('a');
			link.href = base64Content;
			link.download = fileName;
			link.target = '_blank';
			
			// Trigger download
			document.body.appendChild(link);
			link.click();
			document.body.removeChild(link);
			
			toast.success(`Downloading ${fileName}`);
		} catch (error: any) {
			toast.error("Failed to download file");
		}
	};

	const handleDeleteMessage = async (messageId: number) => {
		try {
			await messengerService.deleteMessage(messageId);
			setMessages(prev => prev.filter(msg => msg.id !== `msg_${messageId}`));
			setShowMessageMenu(null);
			toast.success("Message deleted successfully");
		} catch (error: any) {
			toast.error(error.message || "Failed to delete message");
		}
	};

	const handleShareMessage = async (message: Message) => {
		try {
			await messengerService.shareMessage(message);
			setShowMessageMenu(null);
			toast.success("Message copied to clipboard");
		} catch (error: any) {
			toast.error(error.message || "Failed to share message");
		}
	};

	const handleReplyToMessage = (message: Message) => {
		setReplyingTo(message);
		setShowMessageMenu(null);
		// Focus on message input
		const input = document.querySelector('input[placeholder*="Type a message"]') as HTMLInputElement;
		input?.focus();
	};

	const handleUnsendMessage = async (messageId: number) => {
		try {
			await messengerService.deleteMessage(messageId);
			setMessages(prev => prev.filter(msg => msg.id !== `msg_${messageId}`));
			setShowMessageMenu(null);
			toast.success("Message unsent successfully");
		} catch (error: any) {
			toast.error(error.message || "Failed to unsend message");
		}
	};

	const cancelReply = () => {
		setReplyingTo(null);
	};

	const loadMessages = async (participantId: number) => {
		try {
			const data = await messengerService.getMessages(participantId);
			setMessages(data);
			// Mark messages as read and notify realtime service
			await messengerService.markMessagesAsRead(participantId);
			realtimeMessagingService.notifyStatusUpdate(participantId, 'read');
			
			// Update last check time to track from the latest message timestamp
			// This ensures new messages after this point are detected
			if (data.length > 0) {
				const latestMessage = data[data.length - 1];
				// Use the latest message timestamp as the last check point
				realtimeMessagingService.updateLastCheckTime(participantId, latestMessage.timestamp);
			} else {
				// No messages yet, set to current time
				realtimeMessagingService.updateLastCheckTime(participantId);
			}
			
			// Set active conversation
			realtimeMessagingService.setActiveConversation(participantId);
			
			// Update conversation unread count
			setConversations(prev => prev.map(conv => 
				conv.participantId === participantId
					? { ...conv, unreadCount: 0 }
					: conv
			));
		} catch (error: any) {
			toast.error(error.message || "Failed to load messages");
		}
	};

	const scrollToBottom = () => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	};

	const filteredConversations = conversations.filter((conversation) =>
		conversation.participant.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
		conversation.participant.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
		conversation.participant.email.toLowerCase().includes(searchTerm.toLowerCase())
	);

	const handleSendMessage = async () => {
		if (!messageInput.trim() || !selectedConversation || isSending) return;

		try {
			setIsSending(true);
			
			// Prepare message content with reply context if replying
			let messageContent = messageInput.trim();
			if (replyingTo) {
				const replyText = replyingTo.messageType === 'text' 
					? replyingTo.content 
					: replyingTo.messageType === 'voice' 
						? '🎤 Voice message' 
						: replyingTo.messageType === 'image' 
							? '📷 Image' 
							: '📎 File';
				messageContent = `Replying to: ${replyText}\n\n${messageInput.trim()}`;
			}

			const newMessage = await messengerService.sendMessage({
				receiverId: selectedConversation.participantId,
				content: messageContent,
				messageType: 'text',
			});

			// Add message immediately with 'sent' status
			const messageWithStatus = { ...newMessage, status: 'sent' as const };
			setMessages(prev => [...prev, messageWithStatus]);
			setMessageInput("");
			setReplyingTo(null); // Clear reply state
			
			// Update conversation's last message
			setConversations(prev => prev.map(conv => 
				conv.id === selectedConversation.id 
					? { ...conv, lastMessage: messageWithStatus, lastActivity: messageWithStatus.timestamp }
					: conv
			));

			// Notify realtime service about new message
			realtimeMessagingService.notifyNewMessage(messageWithStatus, selectedConversation.participantId);
			
			// Simulate status progression: sent -> delivered -> read
			setTimeout(() => {
				setMessages(prev => prev.map(msg => 
					msg.id === messageWithStatus.id && msg.status === 'sent'
						? { ...msg, status: 'delivered' }
						: msg
				));
				realtimeMessagingService.notifyStatusUpdate(selectedConversation.participantId, 'delivered');
			}, 1000);

			toast.success("Message sent successfully");
		} catch (error: any) {
			toast.error(error.message || "Failed to send message");
		} finally {
			setIsSending(false);
		}
	};

	const handleSendVoiceNote = async () => {
		if (!audioBlob || !selectedConversation || isSending) return;

		try {
			setIsSending(true);
			const newMessage = await messengerService.sendVoiceNote({
				receiverId: selectedConversation.participantId,
				audioBlob,
				duration,
			});

			// Add message immediately with 'sent' status
			const messageWithStatus = { ...newMessage, status: 'sent' as const };
			setMessages(prev => [...prev, messageWithStatus]);
			clearRecording();
			
			// Update conversation's last message
			setConversations(prev => prev.map(conv => 
				conv.id === selectedConversation.id 
					? { ...conv, lastMessage: messageWithStatus, lastActivity: messageWithStatus.timestamp }
					: conv
			));

			// Notify realtime service about new message
			realtimeMessagingService.notifyNewMessage(messageWithStatus, selectedConversation.participantId);
			
			// Simulate status progression: sent -> delivered -> read
			setTimeout(() => {
				setMessages(prev => prev.map(msg => 
					msg.id === messageWithStatus.id && msg.status === 'sent'
						? { ...msg, status: 'delivered' }
						: msg
				));
				realtimeMessagingService.notifyStatusUpdate(selectedConversation.participantId, 'delivered');
			}, 1000);

			toast.success("Voice note sent successfully");
		} catch (error: any) {
			toast.error(error.message || "Failed to send voice note");
		} finally {
			setIsSending(false);
		}
	};

	const handleKeyPress = (e: React.KeyboardEvent) => {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			handleSendMessage();
		}
	};

	const handleFileUpload = () => {
		fileInputRef.current?.click();
	};

	const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file || !selectedConversation) return;

		// Validate file size (max 10MB)
		const maxSize = 10 * 1024 * 1024; // 10MB
		if (file.size > maxSize) {
			toast.error("File size exceeds 10MB limit");
			return;
		}

		// Validate file type
		const allowedTypes = [
			'image/jpeg', 'image/png', 'image/gif', 'image/webp',
			'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
			'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			'text/plain', 'text/csv'
		];
		
		if (!allowedTypes.includes(file.type)) {
			toast.error("File type not supported. Please upload images, PDFs, documents, or text files.");
			return;
		}

		try {
			setIsSending(true);
			const newMessage = await messengerService.uploadFile(file, selectedConversation.participantId);
			
			// Add message immediately with 'sent' status
			const messageWithStatus = { ...newMessage, status: 'sent' as const };
			setMessages(prev => [...prev, messageWithStatus]);
			
			// Update conversation's last message
			setConversations(prev => prev.map(conv => 
				conv.id === selectedConversation.id 
					? { ...conv, lastMessage: messageWithStatus, lastActivity: messageWithStatus.timestamp }
					: conv
			));

			// Notify realtime service about new message
			realtimeMessagingService.notifyNewMessage(messageWithStatus, selectedConversation.participantId);
			
			// Simulate status progression: sent -> delivered -> read
			setTimeout(() => {
				setMessages(prev => prev.map(msg => 
					msg.id === messageWithStatus.id && msg.status === 'sent'
						? { ...msg, status: 'delivered' }
						: msg
				));
				realtimeMessagingService.notifyStatusUpdate(selectedConversation.participantId, 'delivered');
			}, 1000);

			toast.success(`${file.type.startsWith('image/') ? 'Image' : 'File'} sent successfully`);
		} catch (error: any) {
			toast.error(error.message || "Failed to send file");
		} finally {
			setIsSending(false);
			// Clear the file input
			if (fileInputRef.current) {
				fileInputRef.current.value = '';
			}
		}
	};

	const playVoiceMessage = (audioData: string) => {
		if (audioRef.current) {
			audioRef.current.src = audioData;
			audioRef.current.play();
		}
	};

	const formatTimestamp = (timestamp: string) => {
		const date = new Date(timestamp);
		const now = new Date();
		const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

		if (diffInHours < 24) {
			return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
		} else {
			return date.toLocaleDateString();
		}
	};

	const formatDuration = (seconds: number) => {
		const mins = Math.floor(seconds / 60);
		const secs = seconds % 60;
		return `${mins}:${secs.toString().padStart(2, '0')}`;
	};

	// Handle start call
	const handleStartCall = async (callType: 'voice' | 'video') => {
		if (!selectedConversation) return;

		try {
			await startWebRTCCall(callType, selectedConversation.participantId);
			toast.success(`${callType === 'voice' ? 'Voice' : 'Video'} call started`);
		} catch (error: any) {
			toast.error(error.message || `Failed to start ${callType} call`);
		}
	};

	// Handle answer call
	const handleAnswerCall = async () => {
		if (!incomingCall) return;
		
		try {
			await answerCall();
			toast.success('Call answered');
			setIncomingCall(null);
			// Call screen will show automatically when callState.status becomes 'active'
		} catch (error: any) {
			toast.error(error.message || 'Failed to answer call');
			setIncomingCall(null);
		}
	};

	// Handle end call
	const handleEndCall = () => {
		endCall();
		toast.info('Call ended');
		setIncomingCall(null);
	};

	// Handle reject call
	const handleRejectCall = () => {
		rejectCall();
		toast.info('Call rejected');
		setIncomingCall(null);
	};

	if (isLoading) {
		return (
			<div className="flex h-[calc(100vh-120px)] items-center justify-center">
				<div className="text-center">
					<Icon icon="solar:loading-bold-duotone" size={48} className="animate-spin mx-auto mb-4" />
					<Text>Loading conversations...</Text>
				</div>
			</div>
		);
	}

	return (
		<div className="flex h-[calc(100vh-120px)] sm:h-[calc(100vh-120px)] bg-white rounded-lg shadow-lg overflow-hidden relative">
			{/* Left Sidebar - Conversations */}
			<div className={`${isMobile ? (showConversations ? 'w-full' : 'hidden') : 'w-1/3'} border-r border-gray-200 flex flex-col transition-all duration-300`}>
				{/* Header */}
				<div className="p-3 sm:p-4 border-b border-gray-200 bg-gray-50">
					<div className="flex items-center justify-between mb-3">
						<h2 className="text-xl font-semibold text-gray-800">Messages</h2>
						<div className="flex items-center gap-2">
							<Button variant="ghost" size="sm">
								<Icon icon="solar:settings-bold-duotone" size={20} />
							</Button>
							<Button 
								variant="ghost" 
								size="sm"
								onClick={() => {
									setShowAddContact(true);
									loadAllStaff();
								}}
							>
								<Icon icon="solar:add-circle-bold-duotone" size={20} />
							</Button>
						</div>
					</div>
					<Input
						placeholder="Search conversations..."
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
						className="w-full text-base sm:text-sm"
					/>
				</div>

				{/* Conversations List */}
				<ScrollArea className="flex-1">
					<div className="p-2">
						{filteredConversations.map((conversation) => (
							<div
								key={conversation.id}
								className={`p-2 sm:p-3 rounded-lg cursor-pointer transition-colors active:bg-gray-100 ${
									selectedConversation?.id === conversation.id
										? "bg-blue-50 border border-blue-200"
										: "hover:bg-gray-50"
								}`}
								onClick={() => handleConversationSelect(conversation)}
							>
								<div className="flex items-center gap-3">
									<div className="relative">
										<Avatar className="h-10 w-10 sm:h-12 sm:w-12">
											<AvatarImage 
												src={conversation.participant.profileImage || conversation.participant.avatar} 
												alt={`${conversation.participant.firstName} ${conversation.participant.lastName}`} 
											/>
											<AvatarFallback>
												{conversation.participant.firstName[0]}{conversation.participant.lastName[0]}
											</AvatarFallback>
										</Avatar>
										{conversation.participant.isOnline && (
											<div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
										)}
									</div>
									<div className="flex-1 min-w-0">
										<div className="flex items-center justify-between">
											<Text className="font-semibold text-gray-800 truncate text-sm sm:text-base">
												{conversation.participant.firstName} {conversation.participant.lastName}
											</Text>
											<Text variant="body2" className="text-gray-500 text-xs">
												{formatTimestamp(conversation.lastActivity)}
											</Text>
										</div>
										<div className="flex items-center justify-between mt-1">
											<Text variant="body2" className="text-gray-600 truncate flex-1 text-xs sm:text-sm">
												{conversation.lastMessage?.content || "No messages yet"}
											</Text>
											{conversation.unreadCount > 0 && (
												<Badge className="bg-green-500 text-white text-xs px-2 py-1">
													{conversation.unreadCount}
												</Badge>
											)}
										</div>
									</div>
								</div>
							</div>
						))}
					</div>
				</ScrollArea>
			</div>

			{/* Right Side - Chat */}
			<div className={`${isMobile ? (showConversations ? 'hidden' : 'flex') : 'flex'} flex-1 flex-col`}>
				{selectedConversation ? (
					<>
						{/* Chat Header */}
						<div className="p-3 sm:p-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
							<div className="flex items-center gap-3">
								{isMobile && (
									<Button
										variant="ghost"
										size="sm"
										onClick={handleBackToConversations}
										className="mr-2"
									>
										<Icon icon="solar:arrow-left-bold-duotone" size={20} />
									</Button>
								)}
								<div className="relative">
									<Avatar className="h-8 w-8 sm:h-10 sm:w-10">
										<AvatarImage 
											src={selectedConversation.participant.profileImage || selectedConversation.participant.avatar} 
											alt={`${selectedConversation.participant.firstName} ${selectedConversation.participant.lastName}`} 
										/>
										<AvatarFallback>
											{selectedConversation.participant.firstName[0]}{selectedConversation.participant.lastName[0]}
										</AvatarFallback>
									</Avatar>
									{selectedConversation.participant.isOnline && (
										<div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
									)}
								</div>
								<div>
									<Text className="font-semibold text-gray-800 text-sm sm:text-base">
										{selectedConversation.participant.firstName} {selectedConversation.participant.lastName}
									</Text>
									<Text variant="body2" className="text-gray-500 text-xs sm:text-sm">
										{selectedConversation.participant.isOnline ? "Online" : selectedConversation.participant.lastSeen}
									</Text>
								</div>
							</div>
							<div className="flex items-center gap-2">
								<Button 
									variant="ghost" 
									size="sm"
									onClick={() => handleStartCall('voice')}
									disabled={!selectedConversation}
									title="Voice Call"
								>
									<Icon icon="solar:phone-bold-duotone" size={20} />
								</Button>
								<Button 
									variant="ghost" 
									size="sm"
									onClick={() => handleStartCall('video')}
									disabled={!selectedConversation}
									title="Video Call"
								>
									<Icon icon="solar:videocamera-record-bold-duotone" size={20} />
								</Button>
								<Button 
									variant="ghost" 
									size="sm"
									onClick={() => setShowClearChatDialog(true)}
									className="text-red-600 hover:text-red-700 hover:bg-red-50"
								>
									<Icon icon="solar:trash-bin-trash-bold-duotone" size={20} />
								</Button>
								<Button variant="ghost" size="sm">
									<Icon icon="solar:more-horizontal-bold-duotone" size={20} />
								</Button>
							</div>
						</div>

						{/* Messages Area */}
						<ScrollArea className="flex-1 p-2 sm:p-4">
							<div className="space-y-4">
								{messages.map((message) => (
									<div
										key={message.id}
										className={`flex ${message.senderId === currentStaff.id ? "justify-end" : "justify-start"} group relative`}
									>
										<div
											className={`max-w-[85%] sm:max-w-xs lg:max-w-md px-3 sm:px-4 py-2 rounded-2xl ${
												message.senderId === currentStaff.id
													? "bg-blue-500 text-white"
													: "bg-gray-100 text-gray-800"
											}`}
										>
											{message.messageType === 'voice' ? (
												<div className="flex items-center gap-2">
													<Button
														variant="ghost"
														size="sm"
														className={`p-2 ${message.senderId === currentStaff.id ? "text-white hover:bg-blue-600" : "text-gray-600 hover:bg-gray-200"}`}
														onClick={() => playVoiceMessage(message.content)}
													>
														<Icon icon="solar:play-circle-bold-duotone" size={20} />
													</Button>
													<div>
														<Text className="text-sm">Voice message</Text>
														<Text className={`text-xs ${message.senderId === currentStaff.id ? "text-blue-100" : "text-gray-500"}`}>
															{formatDuration(message.voiceDuration || 0)}
														</Text>
													</div>
												</div>
											) : message.messageType === 'image' ? (
												<div className="cursor-pointer" onClick={() => downloadFile(message.content, message.fileName || 'image')}>
													<img 
														src={message.content} 
														alt="Shared image" 
														className="max-w-full h-auto rounded-lg hover:opacity-90 transition-opacity"
													/>
													<div className="flex items-center justify-between mt-1">
														<Text className={`text-xs ${message.senderId === currentStaff.id ? "text-blue-100" : "text-gray-500"}`}>
															{message.fileName || 'Image'}
														</Text>
														<Button
															variant="ghost"
															size="sm"
															className={`p-1 ${message.senderId === currentStaff.id ? "text-white hover:bg-blue-600" : "text-gray-600 hover:bg-gray-200"}`}
															onClick={(e) => {
																e.stopPropagation();
																downloadFile(message.content, message.fileName || 'image');
															}}
														>
															<Icon icon="solar:download-bold-duotone" size={16} />
														</Button>
													</div>
												</div>
											) : message.messageType === 'file' ? (
												<div className="flex items-center gap-2">
													<Icon icon="solar:file-bold-duotone" size={20} />
													<div className="flex-1">
														<Text className="text-sm">{message.fileName}</Text>
														<Text className={`text-xs ${message.senderId === currentStaff.id ? "text-blue-100" : "text-gray-500"}`}>
															{message.fileSize ? `${(message.fileSize / 1024).toFixed(1)} KB` : ''}
														</Text>
													</div>
													<Button
														variant="ghost"
														size="sm"
														className={`p-1 ${message.senderId === currentStaff.id ? "text-white hover:bg-blue-600" : "text-gray-600 hover:bg-gray-200"}`}
														onClick={() => downloadFile(message.content, message.fileName || 'file')}
													>
														<Icon icon="solar:download-bold-duotone" size={16} />
													</Button>
												</div>
											) : (
												<Text className="text-sm">{message.content}</Text>
											)}
											<div className="flex items-center justify-between mt-1">
												<Text
													variant="body2"
													className={`text-xs ${
														message.senderId === currentStaff.id ? "text-blue-100" : "text-gray-500"
													}`}
												>
													{formatTimestamp(message.timestamp)}
												</Text>
												<div className="flex items-center gap-1">
													{message.senderId === currentStaff.id && (
														<Icon
															icon="solar:check-circle-bold-duotone"
															size={12}
															className={message.status === 'read' ? "text-blue-200" : "text-blue-100"}
														/>
													)}
													<Button
														variant="ghost"
														size="sm"
														className={`p-1 opacity-0 group-hover:opacity-100 transition-opacity ${
															message.senderId === currentStaff.id 
																? "text-white hover:bg-blue-600" 
																: "text-gray-600 hover:bg-gray-200"
														}`}
														onClick={() => setShowMessageMenu(showMessageMenu === parseInt(message.id.replace('msg_', '')) ? null : parseInt(message.id.replace('msg_', '')))}
													>
														<Icon icon="solar:menu-dots-bold-duotone" size={16} />
													</Button>
												</div>
											</div>
										</div>
									</div>
								))}
								<div ref={messagesEndRef} />
							</div>
						</ScrollArea>

						{/* Message Context Menu */}
						{showMessageMenu && (
							<div className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10 message-menu">
								<Card className="w-48 shadow-lg">
									<div className="p-2">
										<Button
											variant="ghost"
											size="sm"
											className="w-full justify-start"
											onClick={() => {
												const message = messages.find(m => parseInt(m.id.replace('msg_', '')) === showMessageMenu);
												if (message) handleReplyToMessage(message);
											}}
										>
											<Icon icon="solar:reply-bold-duotone" size={16} className="mr-2" />
											Reply
										</Button>
										<Button
											variant="ghost"
											size="sm"
											className="w-full justify-start"
											onClick={() => {
												const message = messages.find(m => parseInt(m.id.replace('msg_', '')) === showMessageMenu);
												if (message) handleShareMessage(message);
											}}
										>
											<Icon icon="solar:share-bold-duotone" size={16} className="mr-2" />
											Share
										</Button>
										{messages.find(m => parseInt(m.id.replace('msg_', '')) === showMessageMenu)?.senderId === currentStaff.id && (
											<>
												<Button
													variant="ghost"
													size="sm"
													className="w-full justify-start text-orange-600 hover:text-orange-700"
													onClick={() => handleUnsendMessage(showMessageMenu)}
												>
													<Icon icon="solar:undo-bold-duotone" size={16} className="mr-2" />
													Unsend
												</Button>
												<Button
													variant="ghost"
													size="sm"
													className="w-full justify-start text-red-600 hover:text-red-700"
													onClick={() => handleDeleteMessage(showMessageMenu)}
												>
													<Icon icon="solar:trash-bin-trash-bold-duotone" size={16} className="mr-2" />
													Delete
												</Button>
											</>
										)}
									</div>
								</Card>
							</div>
						)}

						{/* Voice Recording Overlay */}
						{isRecording && (
							<div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
								<Card className="w-80">
									<CardContent className="p-6 text-center">
										<div className="mb-4">
											<Icon 
												icon={isPaused ? "solar:pause-circle-bold-duotone" : "solar:microphone-bold-duotone"} 
												size={48} 
												className="text-red-500 mx-auto mb-2" 
											/>
											<Text className="text-lg font-semibold">
												{isPaused ? "Recording Paused" : "Recording..."}
											</Text>
											<Text className="text-2xl font-mono text-gray-600">
												{formatDuration(duration)}
											</Text>
										</div>
										<div className="flex justify-center gap-4">
											{isPaused ? (
												<Button onClick={resumeRecording} className="bg-green-500 hover:bg-green-600">
													<Icon icon="solar:play-circle-bold-duotone" size={20} />
												</Button>
											) : (
												<Button onClick={pauseRecording} className="bg-yellow-500 hover:bg-yellow-600">
													<Icon icon="solar:pause-circle-bold-duotone" size={20} />
												</Button>
											)}
											<Button onClick={stopRecording} className="bg-red-500 hover:bg-red-600">
												<Icon icon="solar:stop-circle-bold-duotone" size={20} />
											</Button>
											<Button onClick={clearRecording} variant="outline">
												<Icon icon="solar:close-circle-bold-duotone" size={20} />
											</Button>
										</div>
									</CardContent>
								</Card>
							</div>
						)}

						{/* Message Input */}
						<div className="p-2 sm:p-4 border-t border-gray-200 bg-gray-50">
							<div className="flex items-center gap-1 sm:gap-2">
								<Button variant="ghost" size="sm" onClick={handleFileUpload} className="p-2">
									<Icon icon="solar:paperclip-bold-duotone" size={18} className="sm:w-5 sm:h-5" />
								</Button>
								<input
									type="file"
									ref={fileInputRef}
									onChange={handleFileChange}
									className="hidden"
									accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
								/>
								<div className="flex-1 relative">
									<Input
										placeholder="Type a message..."
										value={messageInput}
										onChange={(e) => setMessageInput(e.target.value)}
										onKeyPress={handleKeyPress}
										className="pr-10 text-base sm:text-sm"
										disabled={isSending}
									/>
								</div>
								<Button
									variant="ghost"
									size="sm"
									onClick={isRecording ? stopRecording : startRecording}
									className={`p-2 ${isRecording ? "bg-red-500 text-white hover:bg-red-600" : ""}`}
								>
									<Icon icon="solar:microphone-bold-duotone" size={18} className="sm:w-5 sm:h-5" />
								</Button>
								<Button 
									onClick={handleSendMessage} 
									disabled={!messageInput.trim() || isSending}
									className="p-2"
								>
									{isSending ? (
										<Icon icon="solar:loading-bold-duotone" size={18} className="animate-spin sm:w-5 sm:h-5" />
									) : (
										<Icon icon="solar:plain-3-bold-duotone" size={18} className="sm:w-5 sm:h-5" />
									)}
								</Button>
							</div>

							{/* Voice Note Preview */}
							{audioBlob && !isRecording && (
								<div className="mt-3 p-3 bg-gray-100 rounded-lg flex items-center justify-between">
									<div className="flex items-center gap-3">
										<Icon icon="solar:microphone-bold-duotone" size={20} className="text-gray-600" />
										<div>
											<Text className="text-sm font-medium">Voice note ({formatDuration(duration)})</Text>
											<Text className="text-xs text-gray-500">Ready to send</Text>
										</div>
									</div>
									<div className="flex items-center gap-2">
										<Button variant="ghost" size="sm" onClick={() => playVoiceMessage(audioUrl!)}>
											<Icon icon="solar:play-circle-bold-duotone" size={20} />
										</Button>
										<Button variant="ghost" size="sm" onClick={clearRecording}>
											<Icon icon="solar:close-circle-bold-duotone" size={20} />
										</Button>
										<Button size="sm" onClick={handleSendVoiceNote} disabled={isSending}>
											Send
										</Button>
									</div>
								</div>
							)}
						</div>
					</>
				) : (
					<div className="flex-1 flex items-center justify-center">
						<div className="text-center">
							<Icon icon="solar:chat-round-dots-bold-duotone" size={64} className="text-gray-400 mx-auto mb-4" />
							<Text className="text-gray-500">Select a conversation to start messaging</Text>
						</div>
					</div>
				)}
			</div>

			{/* Hidden audio element for voice playback */}
			<audio ref={audioRef} className="hidden" />

			{/* Incoming Call Notification */}
			{incomingCall && callState.status !== 'active' && callState.status !== 'calling' && (
				<IncomingCall
					callType={incomingCall.type}
					from={incomingCall.from}
					onAnswer={handleAnswerCall}
					onReject={handleRejectCall}
				/>
			)}

			{/* Call Screen */}
			{callState.status !== 'idle' && callState.callType && (
				<CallScreen
					callType={callState.callType}
					status={callState.status}
					participant={
						selectedConversation?.participant || 
						(incomingCall ? incomingCall.from : {
							id: 0,
							firstName: 'Unknown',
							lastName: 'User',
							email: '',
							role: '',
							status: 'active',
						})
					}
					localStream={callState.localStream}
					remoteStream={callState.remoteStream}
					duration={callState.duration}
					isMuted={callState.isMuted}
					isVideoEnabled={callState.isVideoEnabled}
					onAnswer={handleAnswerCall}
					onReject={handleRejectCall}
					onEnd={handleEndCall}
					onToggleMute={toggleMute}
					onToggleVideo={toggleVideo}
				/>
			)}

			{/* Add Contact Modal */}
			{showAddContact && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-2xl mx-4 max-h-[80vh] overflow-hidden">
						<div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
							<h3 className="text-lg font-semibold text-gray-800">Start New Conversation</h3>
							<Button variant="ghost" size="sm" onClick={() => setShowAddContact(false)}>
								<Icon icon="solar:close-circle-bold-duotone" size={20} />
							</Button>
						</div>
						<ScrollArea className="max-h-96">
							<div className="p-4">
								{isLoadingStaff ? (
									<div className="flex items-center justify-center py-8">
										<Icon icon="solar:loading-bold-duotone" size={32} className="animate-spin mr-2" />
										<Text>Loading staff members...</Text>
									</div>
								) : (
									<div className="space-y-2">
										{allStaff.map((staff) => (
											<div
												key={staff.id}
												className="p-3 rounded-lg cursor-pointer hover:bg-gray-50 border border-gray-200"
												onClick={() => handleAddContact(staff)}
											>
												<div className="flex items-center gap-3">
													<Avatar className="h-10 w-10">
														<AvatarImage 
															src={staff.profileImage || staff.avatar} 
															alt={`${staff.firstName} ${staff.lastName}`} 
														/>
														<AvatarFallback>
															{staff.firstName[0]}{staff.lastName[0]}
														</AvatarFallback>
													</Avatar>
													<div className="flex-1">
														<Text className="font-semibold text-gray-800">
															{staff.firstName} {staff.lastName}
														</Text>
														<Text variant="body2" className="text-gray-500">
															{staff.position} • {staff.role}
														</Text>
														<Text variant="body2" className="text-gray-400">
															{staff.email}
														</Text>
													</div>
													<Button size="sm" variant="outline">
														<Icon icon="solar:chat-round-dots-bold-duotone" size={16} />
													</Button>
												</div>
											</div>
										))}
										{allStaff.length === 0 && !isLoadingStaff && (
											<div className="text-center py-8">
												<Text className="text-gray-500">No staff members available</Text>
											</div>
										)}
									</div>
								)}
							</div>
						</ScrollArea>
					</Card>
				</div>
			)}

			{/* Clear Chat Confirmation Dialog */}
			{showClearChatDialog && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-md mx-4">
						<CardContent className="p-6">
							<div className="flex items-center gap-3 mb-4">
								<div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
									<Icon icon="solar:trash-bin-trash-bold-duotone" size={24} className="text-red-600" />
								</div>
								<div>
									<h3 className="text-lg font-semibold text-gray-800">Clear Chat</h3>
									<p className="text-sm text-gray-500">This action cannot be undone</p>
								</div>
							</div>
							<p className="text-gray-600 mb-6">
								Are you sure you want to clear all messages in this conversation? This action will permanently delete all messages between you and {selectedConversation?.participant.firstName} {selectedConversation?.participant.lastName}.
							</p>
							<div className="flex gap-3 justify-end">
								<Button 
									variant="outline" 
									onClick={() => setShowClearChatDialog(false)}
								>
									Cancel
								</Button>
								<Button 
									variant="destructive" 
									onClick={handleClearChat}
									className="bg-red-600 hover:bg-red-700"
								>
									<Icon icon="solar:trash-bin-trash-bold-duotone" size={16} className="mr-2" />
									Clear Chat
								</Button>
							</div>
						</CardContent>
					</Card>
				</div>
			)}
		</div>
	);
}