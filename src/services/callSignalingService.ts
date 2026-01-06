/**
 * Call Signaling Service
 * Handles call signaling between users using localStorage events and polling
 * In production, this would use WebSocket or a dedicated signaling server
 */

export interface CallSignal {
	type: 'call-offer' | 'call-answer' | 'call-ice-candidate' | 'call-end' | 'call-reject';
	fromUserId: number;
	toUserId: number;
	callType: 'voice' | 'video';
	callId: string;
	offer?: RTCSessionDescriptionInit;
	answer?: RTCSessionDescriptionInit;
	iceCandidate?: RTCIceCandidateInit;
	timestamp: number;
}

const CALL_SIGNAL_PREFIX = 'hcc_call_signal_';
const CALL_STORAGE_KEY = 'hcc_active_calls';
const POLL_INTERVAL = 1000; // Check every second

class CallSignalingService {
	private listeners: Map<string, Set<(signal: CallSignal) => void>> = new Map();
	private pollingInterval: NodeJS.Timeout | null = null;
	private currentUserId: number | null = null;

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
	}

	// Setup localStorage listener for cross-tab communication
	private setupLocalStorageListener() {
		window.addEventListener('storage', (e) => {
			if (e.key && e.key.startsWith(CALL_SIGNAL_PREFIX)) {
				try {
					const signal: CallSignal = JSON.parse(e.newValue || '{}');
					if (signal.toUserId === this.currentUserId) {
						this.notifyListeners(signal);
					}
				} catch (error) {
					console.error('Error parsing call signal:', error);
				}
			}
		});
	}

	// Start polling for call signals
	private startPolling() {
		if (this.pollingInterval) return;

		this.pollingInterval = setInterval(() => {
			this.checkForSignals();
		}, POLL_INTERVAL);
	}

	// Stop polling
	private stopPolling() {
		if (this.pollingInterval) {
			clearInterval(this.pollingInterval);
			this.pollingInterval = null;
		}
	}

	// Check for pending signals
	private checkForSignals() {
		if (!this.currentUserId) return;

		try {
			const activeCalls = this.getActiveCalls();
			activeCalls.forEach(call => {
				if (call.toUserId === this.currentUserId && call.timestamp > Date.now() - 30000) {
					// Signal is recent (within 30 seconds)
					this.notifyListeners(call);
				}
			});
		} catch (error) {
			console.error('Error checking for signals:', error);
		}
	}

	// Get active calls from storage
	private getActiveCalls(): CallSignal[] {
		try {
			const stored = localStorage.getItem(CALL_STORAGE_KEY);
			if (!stored) return [];
			return JSON.parse(stored);
		} catch {
			return [];
		}
	}

	// Store call signal
	private storeCallSignal(signal: CallSignal) {
		try {
			const activeCalls = this.getActiveCalls();
			// Remove old signals for this call
			const filtered = activeCalls.filter(
				c => !(c.callId === signal.callId && c.type === signal.type)
			);
			// Add new signal
			filtered.push(signal);
			// Keep only recent signals (last 30 seconds)
			const recent = filtered.filter(c => c.timestamp > Date.now() - 30000);
			localStorage.setItem(CALL_STORAGE_KEY, JSON.stringify(recent));
			
			// Also store in a unique key for immediate cross-tab notification
			const signalKey = `${CALL_SIGNAL_PREFIX}${signal.callId}_${Date.now()}`;
			localStorage.setItem(signalKey, JSON.stringify(signal));
			// Clean up after a short delay
			setTimeout(() => localStorage.removeItem(signalKey), 100);
		} catch (error) {
			console.error('Error storing call signal:', error);
		}
	}

	// Notify listeners of a signal
	private notifyListeners(signal: CallSignal) {
		const listeners = this.listeners.get(signal.type);
		if (listeners) {
			listeners.forEach(listener => {
				try {
					listener(signal);
				} catch (error) {
					console.error('Error in signal listener:', error);
				}
			});
		}
	}

	// Register listener for signal types
	onSignal(type: CallSignal['type'], callback: (signal: CallSignal) => void) {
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

	// Send call offer
	sendCallOffer(toUserId: number, callType: 'voice' | 'video', offer: RTCSessionDescriptionInit, callId: string) {
		const signal: CallSignal = {
			type: 'call-offer',
			fromUserId: this.currentUserId!,
			toUserId,
			callType,
			callId,
			offer,
			timestamp: Date.now(),
		};
		this.storeCallSignal(signal);
		this.notifyListeners(signal); // Also notify current tab
	}

	// Send call answer
	sendCallAnswer(toUserId: number, callId: string, answer: RTCSessionDescriptionInit) {
		const signal: CallSignal = {
			type: 'call-answer',
			fromUserId: this.currentUserId!,
			toUserId,
			callType: 'voice', // Will be set from the original call
			callId,
			answer,
			timestamp: Date.now(),
		};
		this.storeCallSignal(signal);
		this.notifyListeners(signal);
	}

	// Send ICE candidate
	sendIceCandidate(toUserId: number, callId: string, candidate: RTCIceCandidateInit) {
		const signal: CallSignal = {
			type: 'call-ice-candidate',
			fromUserId: this.currentUserId!,
			toUserId,
			callType: 'voice',
			callId,
			iceCandidate: candidate,
			timestamp: Date.now(),
		};
		this.storeCallSignal(signal);
		this.notifyListeners(signal);
	}

	// Send call end
	sendCallEnd(toUserId: number, callId: string) {
		const signal: CallSignal = {
			type: 'call-end',
			fromUserId: this.currentUserId!,
			toUserId,
			callType: 'voice',
			callId,
			timestamp: Date.now(),
		};
		this.storeCallSignal(signal);
		this.notifyListeners(signal);
	}

	// Send call reject
	sendCallReject(toUserId: number, callId: string) {
		const signal: CallSignal = {
			type: 'call-reject',
			fromUserId: this.currentUserId!,
			toUserId,
			callType: 'voice',
			callId,
			timestamp: Date.now(),
		};
		this.storeCallSignal(signal);
		this.notifyListeners(signal);
	}

	// Generate unique call ID
	generateCallId(): string {
		return `call_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
	}
}

// Export singleton instance
export const callSignalingService = new CallSignalingService();

