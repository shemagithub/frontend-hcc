import { Icon } from "@/components/icon";
import { Avatar, AvatarFallback, AvatarImage } from "@/ui/avatar";
import { Button } from "@/ui/button";
import { Card, CardContent } from "@/ui/card";
import { Text } from "@/ui/typography";
import type { StaffContact } from "@/api/services/messengerService";

interface IncomingCallProps {
	callType: 'voice' | 'video';
	from: StaffContact;
	onAnswer: () => void;
	onReject: () => void;
}

export default function IncomingCall({ callType, from, onAnswer, onReject }: IncomingCallProps) {
	return (
		<div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
			<Card className="w-full max-w-md animate-in fade-in zoom-in duration-300">
				<CardContent className="p-6">
					<div className="text-center mb-6">
						<Avatar className="h-24 w-24 mx-auto mb-4 border-4 border-primary">
							<AvatarImage
								src={from.profileImage || from.avatar}
								alt={`${from.firstName} ${from.lastName}`}
							/>
							<AvatarFallback className="text-3xl">
								{from.firstName[0]}{from.lastName[0]}
							</AvatarFallback>
						</Avatar>
						<Text className="text-2xl font-semibold mb-2">
							{from.firstName} {from.lastName}
						</Text>
						<Text className="text-muted-foreground">
							{callType === 'voice' ? 'Voice' : 'Video'} call incoming...
						</Text>
					</div>

					<div className="flex justify-center gap-4">
						<Button
							size="lg"
							className="h-16 w-16 rounded-full bg-green-500 hover:bg-green-600"
							onClick={onAnswer}
						>
							<Icon icon="solar:phone-bold-duotone" size={28} />
						</Button>
						<Button
							size="lg"
							className="h-16 w-16 rounded-full bg-red-500 hover:bg-red-600"
							onClick={onReject}
						>
							<Icon icon="solar:phone-cross-bold-duotone" size={28} />
						</Button>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}

