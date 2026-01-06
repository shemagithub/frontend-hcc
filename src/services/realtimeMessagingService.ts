/**
 * Real-time Messaging Service
 * Handles real-time message updates, read receipts, and cross-tab synchronization
 * Uses polling and localStorage events for real-time updates
 */

import messengerService, { type Message, type Conversation } from '@/api/services/messengerService';

export type MessageUpdateType = 'new-message' | 'message-status-update' | 'conversation-update';

export interface MessageUpdate {
	type: MessageUpdateType;
	message?: Message;
	participantId?: number;
	status?: 'sent' | 'delivered' | 'read';
	conversation?: Conversation;
}

class RealtimeMessagingService {
	private listeners: Map<MessageUpdateType, Set<(update: MessageUpdate) => void>> = new Map();
	private pollingInterval: NodeJS.Timeout | null = null;
	private currentUserId: number | null = null;
	private activeConversationId: number | null = null;
	private lastMessageCheck: Map<number, number> = new Map(); // participantId -> last message timestamp
	private processedMessageIds: Set<string> = new Set();
	private isPolling: boolean = false;
	private readonly POLL_INTERVAL = 2000; // Poll every 2 seconds
	private readonly MESSAGE_STORAGE_PREFIX = 'hcc_message_';
	private readonly STATUS_STORAGE_PREFIX = 'hcc_status_';

	// Initialize service with current user ID
	init(userId: number) {
		this.currentUserId = userId;
		this.startPolling();
		this.setupLocalStorageListener();
	}

	// Cleanup
	cleanup() {
		this.stopPolling();
		this.listeners.clear();
		this.lastMessageCheck.clear();
		this.processedMessageIds.clear();
	}

	// Setup localStorage listener for cross-tab communication
	private setupLocalStorageListener() {
		window.addEventListener('storage', (e) => {
			if (e.key && (e.key.startsWith(this.MESSAGE_STORAGE_PREFIX) || e.key.startsWith(this.STATUS_STORAGE_PREFIX))) {
				try {
					const update: MessageUpdate = JSON.parse(e.newValue || '{}');
					if (update.participantId && update.participantId !== this.currentUserId) {
						this.notifyListeners(update);
					}
				} catch (error) {
					console.error('Error parsing message update:', error);
				}
			}
		});
	}

	// Start polling for new messages
	private startPolling() {
		if (this.pollingInterval || this.isPolling) return;

		this.pollingInterval = setInterval(() => {
			this.pollForMessages();
		}, this.POLL_INTERVAL);
	}

	// Stop polling
	private stopPolling() {
		if (this.pollingInterval) {
			clearInterval(this.pollingInterval);
			this.pollingInterval = null;
		}
		this.isPolling = false;
	}

	// Poll for new messages
	private async pollForMessages() {
		if (!this.currentUserId || this.isPolling) return;

		this.isPolling = true;

		try {
			// Get all conversations to check for new messages
			const conversations = await messengerService.getConversations();

			for (const conv of conversations) {
				// Get last check time
				const lastCheck = this.lastMessageCheck.get(conv.participantId) || 0;

				// Get recent messages
				const messages = await messengerService.getMessages(conv.participantId);
				
				// Filter new messages (received after last check)
				const newMessages = messages.filter(msg => {
					const msgId = msg.id;
					const msgTime = new Date(msg.timestamp).getTime();
					
					// Skip if already processed
					if (this.processedMessageIds.has(msgId)) {
						return false;
					}

					// Check if message is new (received by current user and after last check)
					if (msgTime > lastCheck && msg.receiverId === this.currentUserId) {
						this.processedMessageIds.add(msgId);
						return true;
					}

					return false;
				});

				// Notify about new messages
				for (const message of newMessages) {
					this.notifyListeners({
						type: 'new-message',
						message,
						participantId: message.senderId,
					});

					// Store in localStorage for cross-tab sync
					const storageKey = `${this.MESSAGE_STORAGE_PREFIX}${message.id}`;
					localStorage.setItem(storageKey, JSON.stringify({
						type: 'new-message',
						message,
						participantId: message.senderId,
					}));
					
					// Clean up after a short delay
					setTimeout(() => localStorage.removeItem(storageKey), 100);
				}

				// Update last check time to current time for all conversations
				this.lastMessageCheck.set(conv.participantId, Date.now());
			}
		} catch (error) {
			console.error('Error polling for messages:', error);
		} finally {
			this.isPolling = false;
		}
	}

	// Notify listeners of an update
	private notifyListeners(update: MessageUpdate) {
		const listeners = this.listeners.get(update.type);
		if (listeners) {
			listeners.forEach(listener => {
				try {
					listener(update);
				} catch (error) {
					console.error('Error in message update listener:', error);
				}
			});
		}
	}

	// Register listener for update types
	onUpdate(type: MessageUpdateType, callback: (update: MessageUpdate) => void) {
		if (!this.listeners.has(type)) {
			this.listeners.set(type, new Set());
		}
		this.listeners.get(type)!.add(callback);

		// Return unsubscribe function
		return () => {
			const listeners = this.listeners.get(type);
			if (listeners) {
				listeners.delete(callback);
			}
		};
	}

	// Set active conversation
	setActiveConversation(participantId: number | null) {
		this.activeConversationId = participantId;
		
		// Reset last check for this conversation when switching to ensure new messages are detected
		if (participantId) {
			// Set to current time minus a small buffer to catch recent messages
			this.lastMessageCheck.set(participantId, Date.now() - 5000);
		}
	}

	// Notify about a new message (when sending)
	notifyNewMessage(message: Message, participantId: number) {
		// Store in localStorage for cross-tab sync
		const storageKey = `${this.MESSAGE_STORAGE_PREFIX}${message.id}`;
		localStorage.setItem(storageKey, JSON.stringify({
			type: 'new-message',
			message,
			participantId,
		}));

		// Notify current tab
		this.notifyListeners({
			type: 'new-message',
			message,
			participantId,
		});

		// Clean up after a short delay
		setTimeout(() => localStorage.removeItem(storageKey), 100);
	}

	// Notify about status update
	notifyStatusUpdate(participantId: number, status: 'sent' | 'delivered' | 'read') {
		// Store in localStorage for cross-tab sync
		const storageKey = `${this.STATUS_STORAGE_PREFIX}${participantId}_${Date.now()}`;
		localStorage.setItem(storageKey, JSON.stringify({
			type: 'message-status-update',
			participantId,
			status,
		}));

		// Notify current tab
		this.notifyListeners({
			type: 'message-status-update',
			participantId,
			status,
		});

		// Clean up after a short delay
		setTimeout(() => localStorage.removeItem(storageKey), 100);
	}

	// Mark messages as read and notify
	async markAsRead(participantId: number) {
		if (!this.currentUserId) return;

		try {
			await messengerService.markMessagesAsRead(participantId);
			
			// Notify status update
			this.notifyStatusUpdate(participantId, 'read');
		} catch (error) {
			console.error('Error marking messages as read:', error);
		}
	}

	// Clear processed messages (useful when switching conversations)
	clearProcessedMessages() {
		this.processedMessageIds.clear();
	}

	// Update last check time for a conversation (used when loading messages)
	updateLastCheckTime(participantId: number, lastMessageTimestamp?: string) {
		if (lastMessageTimestamp) {
			this.lastMessageCheck.set(participantId, new Date(lastMessageTimestamp).getTime());
		} else {
			// Set to current time minus a small buffer to catch recent messages
			this.lastMessageCheck.set(participantId, Date.now() - 5000);
		}
	}
}

// Create and export singleton instance
const realtimeMessagingService = new RealtimeMessagingService();

export { realtimeMessagingService };

