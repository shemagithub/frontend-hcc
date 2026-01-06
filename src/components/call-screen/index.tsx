import { Icon } from "@/components/icon";
import { Avatar, AvatarFallback, AvatarImage } from "@/ui/avatar";
import { Button } from "@/ui/button";
import { Card, CardContent } from "@/ui/card";
import { Text } from "@/ui/typography";
import { useRef, useEffect } from "react";
import type { CallType, CallStatus } from "@/hooks/useWebRTC";
import type { StaffContact } from "@/api/services/messengerService";

interface CallScreenProps {
	callType: CallType;
	status: CallStatus;
	participant: StaffContact;
	localStream: MediaStream | null;
	remoteStream: MediaStream | null;
	duration: number;
	isMuted: boolean;
	isVideoEnabled: boolean;
	onAnswer: () => void;
	onReject: () => void;
	onEnd: () => void;
	onToggleMute: () => void;
	onToggleVideo: () => void;
}

export default function CallScreen({
	callType,
	status,
	participant,
	localStream,
	remoteStream,
	duration,
	isMuted,
	isVideoEnabled,
	onAnswer,
	onReject,
	onEnd,
	onToggleMute,
	onToggleVideo,
}: CallScreenProps) {
	const localVideoRef = useRef<HTMLVideoElement>(null);
	const remoteVideoRef = useRef<HTMLVideoElement>(null);

	// Attach streams to video elements
	useEffect(() => {
		if (localVideoRef.current) {
			if (localStream) {
				localVideoRef.current.srcObject = localStream;
			} else {
				localVideoRef.current.srcObject = null;
			}
		}
		return () => {
			if (localVideoRef.current) {
				localVideoRef.current.srcObject = null;
			}
		};
	}, [localStream]);

	useEffect(() => {
		if (remoteVideoRef.current) {
			if (remoteStream) {
				remoteVideoRef.current.srcObject = remoteStream;
			} else {
				remoteVideoRef.current.srcObject = null;
			}
		}
		return () => {
			if (remoteVideoRef.current) {
				remoteVideoRef.current.srcObject = null;
			}
		};
	}, [remoteStream]);

	const formatDuration = (seconds: number) => {
		const mins = Math.floor(seconds / 60);
		const secs = seconds % 60;
		return `${mins}:${secs.toString().padStart(2, '0')}`;
	};

	const getStatusText = () => {
		switch (status) {
			case 'calling':
				return 'Calling...';
			case 'ringing':
				return 'Ringing...';
			case 'active':
				return formatDuration(duration);
			case 'ended':
				return 'Call ended';
			case 'rejected':
				return 'Call rejected';
			case 'missed':
				return 'Missed call';
			default:
				return '';
		}
	};

	// Determine what to show in main view
	const showRemoteVideo = callType === 'video' && status === 'active' && remoteStream;
	const showLocalVideoMain = callType === 'video' && localStream && (status === 'calling' || status === 'ringing' || (status === 'active' && !remoteStream));
	const showAvatar = !showRemoteVideo && !showLocalVideoMain;

	return (
		<div className="fixed inset-0 bg-black z-50 flex items-center justify-center overflow-hidden">
			{/* Remote Video (Main View) - For Active Video Calls */}
			{showRemoteVideo && (
				<video
					ref={remoteVideoRef}
					autoPlay
					playsInline
					className="w-full h-full object-cover"
				/>
			)}

			{/* Local Video (Main View) - While Calling/Ringing or Active without Remote */}
			{showLocalVideoMain && (
				<video
					ref={localVideoRef}
					autoPlay
					playsInline
					muted
					className="w-full h-full object-cover"
				/>
			)}

			{/* Avatar View - For Voice Calls or No Video */}
			{showAvatar && (
				<div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-900 to-purple-900">
					<div className="text-center">
						<Avatar className="h-32 w-32 mx-auto mb-4 border-4 border-white">
							<AvatarImage
								src={participant.profileImage || participant.avatar}
								alt={`${participant.firstName} ${participant.lastName}`}
							/>
							<AvatarFallback className="text-4xl">
								{participant.firstName[0]}{participant.lastName[0]}
							</AvatarFallback>
						</Avatar>
						<Text className="text-white text-2xl font-semibold mb-2">
							{participant.firstName} {participant.lastName}
						</Text>
						<Text className="text-white/80 text-lg">
							{getStatusText()}
						</Text>
					</div>
				</div>
			)}

			{/* Local Video (Picture-in-Picture) - Show when remote video is active */}
			{callType === 'video' && localStream && status === 'active' && remoteStream && (
				<div className="absolute bottom-28 right-4 w-40 h-56 rounded-xl overflow-hidden border-4 border-white shadow-2xl bg-black z-10">
					<video
						ref={localVideoRef}
						autoPlay
						playsInline
						muted
						className="w-full h-full object-cover"
					/>
					{!isVideoEnabled && (
						<div className="absolute inset-0 bg-black/80 flex items-center justify-center">
							<Icon icon="solar:videocamera-slash-bold-duotone" size={32} className="text-white" />
						</div>
					)}
					<div className="absolute bottom-2 left-2 right-2 bg-black/70 rounded px-2 py-1 backdrop-blur-sm">
						<Text className="text-white text-xs text-center font-semibold">You</Text>
					</div>
				</div>
			)}

			{/* Call Controls */}
			<div className="absolute bottom-6 left-0 right-0 flex justify-center items-center gap-4 px-4">
				{status === 'active' ? (
					<>
						{/* Mute Button */}
						<Button
							size="lg"
							className={`h-16 w-16 rounded-full transition-all ${
								isMuted 
									? 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-500/50' 
									: 'bg-white/20 hover:bg-white/30 border-2 border-white/50 text-white backdrop-blur-sm'
							}`}
							onClick={onToggleMute}
							title={isMuted ? "Unmute" : "Mute"}
						>
							<Icon 
								icon={isMuted ? "solar:microphone-slash-bold-duotone" : "solar:microphone-bold-duotone"} 
								size={28} 
							/>
						</Button>
						
						{/* Video Toggle Button (Video Calls Only) */}
						{callType === 'video' && (
							<Button
								size="lg"
								className={`h-16 w-16 rounded-full transition-all ${
									!isVideoEnabled 
										? 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-500/50' 
										: 'bg-white/20 hover:bg-white/30 border-2 border-white/50 text-white backdrop-blur-sm'
								}`}
								onClick={onToggleVideo}
								title={isVideoEnabled ? "Turn off camera" : "Turn on camera"}
							>
								<Icon 
									icon={!isVideoEnabled ? "solar:videocamera-slash-bold-duotone" : "solar:videocamera-record-bold-duotone"} 
									size={28} 
								/>
							</Button>
						)}
						
						{/* Hang Up Button */}
						<Button
							size="lg"
							className="h-20 w-20 rounded-full bg-red-600 hover:bg-red-700 text-white shadow-xl shadow-red-500/50 transition-all hover:scale-110"
							onClick={onEnd}
							title="End Call"
						>
							<Icon icon="solar:phone-cross-bold-duotone" size={32} />
						</Button>
					</>
				) : status === 'calling' || status === 'ringing' ? (
					<>
						{/* Hang Up Button (While Calling/Ringing) */}
						<Button
							size="lg"
							className="h-20 w-20 rounded-full bg-red-600 hover:bg-red-700 text-white shadow-xl shadow-red-500/50 transition-all hover:scale-110"
							onClick={onEnd}
							title="Cancel Call"
						>
							<Icon icon="solar:phone-cross-bold-duotone" size={32} />
						</Button>
					</>
				) : null}
			</div>

			{/* Call Info Overlay */}
			{status === 'active' && (
				<div className="absolute top-6 left-6 bg-black/60 rounded-xl p-4 backdrop-blur-md border border-white/20">
					<div className="flex items-center gap-3">
						<Avatar className="h-10 w-10 border-2 border-white/50">
							<AvatarImage
								src={participant.profileImage || participant.avatar}
								alt={`${participant.firstName} ${participant.lastName}`}
							/>
							<AvatarFallback className="text-sm">
								{participant.firstName[0]}{participant.lastName[0]}
							</AvatarFallback>
						</Avatar>
						<div>
							<Text className="text-white font-semibold text-base">
								{participant.firstName} {participant.lastName}
							</Text>
							<div className="flex items-center gap-2">
								<div className={`w-2 h-2 rounded-full ${callType === 'video' ? 'bg-green-400' : 'bg-blue-400'}`}></div>
								<Text className="text-white/90 text-sm font-mono">
									{formatDuration(duration)}
								</Text>
							</div>
						</div>
					</div>
				</div>
			)}

			{/* Status Indicator for Calling/Ringing */}
			{(status === 'calling' || status === 'ringing') && (
				<div className="absolute top-6 left-6 bg-black/60 rounded-xl p-4 backdrop-blur-md border border-white/20">
					<div className="flex items-center gap-3">
						<div className="relative">
							<Avatar className="h-12 w-12 border-2 border-white/50">
								<AvatarImage
									src={participant.profileImage || participant.avatar}
									alt={`${participant.firstName} ${participant.lastName}`}
								/>
								<AvatarFallback>
									{participant.firstName[0]}{participant.lastName[0]}
								</AvatarFallback>
							</Avatar>
							{status === 'ringing' && (
								<div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full animate-pulse border-2 border-white"></div>
							)}
						</div>
						<div>
							<Text className="text-white font-semibold">
								{participant.firstName} {participant.lastName}
							</Text>
							<Text className="text-white/80 text-sm flex items-center gap-2">
								<Icon icon="solar:phone-calling-bold-duotone" size={16} className="animate-pulse" />
								{getStatusText()}
							</Text>
						</div>
					</div>
				</div>
			)}

			{/* Muted Indicator */}
			{status === 'active' && isMuted && (
				<div className="absolute top-6 right-6 bg-red-600/90 rounded-lg px-4 py-2 backdrop-blur-sm border border-red-400/50">
					<div className="flex items-center gap-2">
						<Icon icon="solar:microphone-slash-bold-duotone" size={20} className="text-white" />
						<Text className="text-white text-sm font-semibold">Muted</Text>
					</div>
				</div>
			)}
		</div>
	);
}

