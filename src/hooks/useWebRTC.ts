import { useState, useRef, useCallback, useEffect } from 'react';
import { callSignalingService, type CallSignal } from '@/services/callSignalingService';

export type CallType = 'voice' | 'video';
export type CallStatus = 'idle' | 'calling' | 'ringing' | 'active' | 'ended' | 'rejected' | 'missed';

export interface CallState {
	callType: CallType | null;
	status: CallStatus;
	localStream: MediaStream | null;
	remoteStream: MediaStream | null;
	duration: number;
	error: string | null;
	isMuted: boolean;
	isVideoEnabled: boolean;
	currentCallId: string | null;
	callerId: number | null;
	calleeId: number | null;
}

export interface WebRTCHooks {
	callState: CallState;
	startCall: (callType: CallType, participantId: number) => Promise<void>;
	answerCall: () => Promise<void>;
	endCall: () => void;
	rejectCall: () => void;
	toggleMute: () => void;
	toggleVideo: () => void;
	onIncomingCall: (callback: (call: { callId: string; callType: CallType; fromUserId: number }) => void) => () => void;
}

export const useWebRTC = (): WebRTCHooks => {
	const [callState, setCallState] = useState<CallState>({
		callType: null,
		status: 'idle',
		localStream: null,
		remoteStream: null,
		duration: 0,
		error: null,
		isMuted: false,
		isVideoEnabled: true,
		currentCallId: null,
		callerId: null,
		calleeId: null,
	});

	const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
	const localStreamRef = useRef<MediaStream | null>(null);
	const remoteStreamRef = useRef<MediaStream | null>(null);
	const durationTimerRef = useRef<NodeJS.Timeout | null>(null);
	const callStartTimeRef = useRef<number>(0);
	const incomingCallCallbackRef = useRef<((call: { callId: string; callType: CallType; fromUserId: number }) => void) | null>(null);
	const currentUserIdRef = useRef<number | null>(null);
	const pendingOfferRef = useRef<{ offer: RTCSessionDescriptionInit; callId: string; callType: CallType; fromUserId: number } | null>(null);
	const callInfoRef = useRef<{ callId: string | null; calleeId: number | null; callerId: number | null }>({
		callId: null,
		calleeId: null,
		callerId: null,
	});

	// Initialize signaling service
	useEffect(() => {
		const userId = parseInt(localStorage.getItem('staffInfo') ? JSON.parse(localStorage.getItem('staffInfo')!).id : '1');
		currentUserIdRef.current = userId;
		callSignalingService.init(userId);

		// Listen for incoming calls
		const unsubscribeOffer = callSignalingService.onSignal('call-offer', (signal: CallSignal) => {
			if (signal.toUserId === userId && signal.offer) {
				pendingOfferRef.current = {
					offer: signal.offer,
					callId: signal.callId,
					callType: signal.callType,
					fromUserId: signal.fromUserId,
				};
				if (incomingCallCallbackRef.current) {
					incomingCallCallbackRef.current({
						callId: signal.callId,
						callType: signal.callType,
						fromUserId: signal.fromUserId,
					});
				}
			}
		});

		// Listen for call answers
		const unsubscribeAnswer = callSignalingService.onSignal('call-answer', (signal: CallSignal) => {
			if (signal.toUserId === userId && signal.answer && peerConnectionRef.current) {
				peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(signal.answer))
					.catch(console.error);
			}
		});

		// Listen for ICE candidates
		const unsubscribeICE = callSignalingService.onSignal('call-ice-candidate', (signal: CallSignal) => {
			if (signal.toUserId === userId && signal.iceCandidate && peerConnectionRef.current) {
				peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(signal.iceCandidate))
					.catch(console.error);
			}
		});

		// Listen for call end
		const unsubscribeEnd = callSignalingService.onSignal('call-end', (signal: CallSignal) => {
			if (signal.toUserId === userId || signal.fromUserId === userId) {
				endCall();
			}
		});

		// Listen for call reject
		const unsubscribeReject = callSignalingService.onSignal('call-reject', (signal: CallSignal) => {
			if (signal.toUserId === userId) {
				setCallState(prev => ({ ...prev, status: 'rejected' }));
				setTimeout(() => endCall(), 1000);
			}
		});

		return () => {
			unsubscribeOffer();
			unsubscribeAnswer();
			unsubscribeICE();
			unsubscribeEnd();
			unsubscribeReject();
			callSignalingService.cleanup();
		};
	}, []);

	// Cleanup on unmount
	useEffect(() => {
		return () => {
			endCall();
		};
	}, []);

	// Update duration during active call
	useEffect(() => {
		if (callState.status === 'active') {
			callStartTimeRef.current = Date.now();
			durationTimerRef.current = setInterval(() => {
				setCallState(prev => ({
					...prev,
					duration: Math.floor((Date.now() - callStartTimeRef.current) / 1000),
				}));
			}, 1000);
		} else {
			if (durationTimerRef.current) {
				clearInterval(durationTimerRef.current);
				durationTimerRef.current = null;
			}
		}

		return () => {
			if (durationTimerRef.current) {
				clearInterval(durationTimerRef.current);
			}
		};
	}, [callState.status]);

	// Create peer connection
	const createPeerConnection = useCallback(() => {
		const configuration: RTCConfiguration = {
			iceServers: [
				{ urls: 'stun:stun.l.google.com:19302' },
				{ urls: 'stun:stun1.l.google.com:19302' },
			],
		};

		const pc = new RTCPeerConnection(configuration);

		// Handle remote stream
		pc.ontrack = (event) => {
			if (event.streams && event.streams[0]) {
				remoteStreamRef.current = event.streams[0];
				setCallState(prev => ({
					...prev,
					remoteStream: event.streams[0],
				}));
			}
		};

		// Handle ICE candidates
		pc.onicecandidate = (event) => {
			if (event.candidate && callInfoRef.current.callId) {
				const otherUserId = callInfoRef.current.calleeId || callInfoRef.current.callerId;
				if (otherUserId) {
					callSignalingService.sendIceCandidate(
						otherUserId,
						callInfoRef.current.callId,
						event.candidate.toJSON()
					);
				}
			}
		};

		// Handle connection state changes
		pc.onconnectionstatechange = () => {
			console.log('Connection state:', pc.connectionState);
			if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
				endCall();
			}
		};

		return pc;
	}, []);

	// Get user media
	const getUserMedia = useCallback(async (callType: CallType): Promise<MediaStream> => {
		const constraints: MediaStreamConstraints = {
			audio: {
				echoCancellation: true,
				noiseSuppression: true,
				autoGainControl: true,
			},
			video: callType === 'video' ? {
				width: { ideal: 1280 },
				height: { ideal: 720 },
				facingMode: 'user',
			} : false,
		};

		try {
			const stream = await navigator.mediaDevices.getUserMedia(constraints);
			return stream;
		} catch (error: any) {
			throw new Error(
				error.name === 'NotAllowedError'
					? 'Camera/microphone access denied. Please allow access in your browser settings.'
					: error.name === 'NotFoundError'
						? 'Camera/microphone not found. Please check your device.'
						: 'Failed to access camera/microphone. Please try again.'
			);
		}
	}, []);

	// Start a call
	const startCall = useCallback(async (callType: CallType, participantId: number) => {
		try {
			const callId = callSignalingService.generateCallId();
			const userId = currentUserIdRef.current!;

			callInfoRef.current = { callId, callerId: userId, calleeId: participantId };
			setCallState(prev => ({
				...prev,
				callType,
				status: 'calling',
				error: null,
				currentCallId: callId,
				callerId: userId,
				calleeId: participantId,
			}));

			// Get local media stream
			const stream = await getUserMedia(callType);
			localStreamRef.current = stream;
			setCallState(prev => ({
				...prev,
				localStream: stream,
			}));

			// Create peer connection
			const pc = createPeerConnection();
			peerConnectionRef.current = pc;

			// Add local tracks to peer connection
			stream.getTracks().forEach(track => {
				pc.addTrack(track, stream);
			});

			// Create offer
			const offer = await pc.createOffer();
			await pc.setLocalDescription(offer);

			// Send offer via signaling service
			callSignalingService.sendCallOffer(participantId, callType, offer, callId);

			// Update status to ringing
			setTimeout(() => {
				setCallState(prev => ({
					...prev,
					status: 'ringing',
				}));
			}, 500);

		} catch (error: any) {
			callInfoRef.current = { callId: null, calleeId: null, callerId: null };
			setCallState(prev => ({
				...prev,
				status: 'idle',
				error: error.message || 'Failed to start call',
			}));
			throw error;
		}
	}, [getUserMedia, createPeerConnection]);

	// Answer a call
	const answerCall = useCallback(async () => {
		if (!pendingOfferRef.current) return;

		const { offer, callId, callType, fromUserId } = pendingOfferRef.current;
		const userId = currentUserIdRef.current!;

		try {
			// Get local media stream
			const stream = await getUserMedia(callType);
			localStreamRef.current = stream;
			
			// Create peer connection
			const pc = createPeerConnection();
			peerConnectionRef.current = pc;

			// Add local tracks
			stream.getTracks().forEach(track => {
				pc.addTrack(track, stream);
			});

			// Set remote description from offer
			await pc.setRemoteDescription(new RTCSessionDescription(offer));

			// Create answer
			const answer = await pc.createAnswer();
			await pc.setLocalDescription(answer);

			// Send answer via signaling service
			callSignalingService.sendCallAnswer(fromUserId, callId, answer);

			// Update state
			callInfoRef.current = { callId, callerId: fromUserId, calleeId: userId };
			setCallState(prev => ({
				...prev,
				callType,
				localStream: stream,
				status: 'active',
				currentCallId: callId,
				callerId: fromUserId,
				calleeId: userId,
			}));

			pendingOfferRef.current = null;

		} catch (error: any) {
			setCallState(prev => ({
				...prev,
				status: 'idle',
				error: error.message || 'Failed to answer call',
			}));
			throw error;
		}
	}, [getUserMedia, createPeerConnection]);

	// End call
	const endCall = useCallback(() => {
		// Notify other peer if we have an active call
		if (callInfoRef.current.callId) {
			const otherUserId = callInfoRef.current.calleeId || callInfoRef.current.callerId;
			if (otherUserId) {
				callSignalingService.sendCallEnd(otherUserId, callInfoRef.current.callId);
			}
		}

		// Stop local stream
		if (localStreamRef.current) {
			localStreamRef.current.getTracks().forEach(track => track.stop());
			localStreamRef.current = null;
		}

		// Stop remote stream
		if (remoteStreamRef.current) {
			remoteStreamRef.current.getTracks().forEach(track => track.stop());
			remoteStreamRef.current = null;
		}

		// Close peer connection
		if (peerConnectionRef.current) {
			peerConnectionRef.current.close();
			peerConnectionRef.current = null;
		}

		// Clear duration timer
		if (durationTimerRef.current) {
			clearInterval(durationTimerRef.current);
			durationTimerRef.current = null;
		}

		setCallState({
			callType: null,
			status: 'idle',
			localStream: null,
			remoteStream: null,
			duration: 0,
			error: null,
			isMuted: false,
			isVideoEnabled: true,
			currentCallId: null,
			callerId: null,
			calleeId: null,
		});
		callInfoRef.current = { callId: null, calleeId: null, callerId: null };
		pendingOfferRef.current = null;
	}, []);

	// Reject call
	const rejectCall = useCallback(() => {
		if (pendingOfferRef.current) {
			const { callId, fromUserId } = pendingOfferRef.current;
			callSignalingService.sendCallReject(fromUserId, callId);
			pendingOfferRef.current = null;
		}
		endCall();
		setCallState(prev => ({
			...prev,
			status: 'rejected',
		}));
	}, [endCall]);

	// Toggle mute
	const toggleMute = useCallback(() => {
		if (localStreamRef.current) {
			localStreamRef.current.getAudioTracks().forEach(track => {
				track.enabled = !track.enabled;
			});
			setCallState(prev => ({
				...prev,
				isMuted: !prev.isMuted,
			}));
		}
	}, []);

	// Toggle video
	const toggleVideo = useCallback(() => {
		if (localStreamRef.current) {
			localStreamRef.current.getVideoTracks().forEach(track => {
				track.enabled = !track.enabled;
			});
			setCallState(prev => ({
				...prev,
				isVideoEnabled: !prev.isVideoEnabled,
			}));
		}
	}, []);

	// Register callback for incoming calls
	const onIncomingCall = useCallback((callback: (call: { callId: string; callType: CallType; fromUserId: number }) => void) => {
		incomingCallCallbackRef.current = callback;
		return () => {
			incomingCallCallbackRef.current = null;
		};
	}, []);

	return {
		callState,
		startCall,
		answerCall,
		endCall,
		rejectCall,
		toggleMute,
		toggleVideo,
		onIncomingCall,
	};
};

