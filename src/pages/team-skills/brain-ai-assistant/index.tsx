import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { Textarea } from "@/ui/textarea";
import { Input } from "@/ui/input";
import { useNavigate } from "react-router";
import { ScrollArea } from "@/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Progress } from "@/ui/progress";
import { Switch } from "@/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { toast } from "sonner";
import { useBasePath } from "@/hooks/use-base-path";
import { useStaffInfo } from "@/store/staffStore";
import projectService from "@/api/services/projectService";

interface Message {
	id: string;
	role: "user" | "assistant";
	content: string;
	timestamp: Date;
	sources?: string[];
	confidence?: number;
	explanation?: string;
}

export default function TeamSkillsBrainAIAssistant() {
	const basePath = useBasePath();
	const navigate = useNavigate();
	const staff = useStaffInfo();
	const [messages, setMessages] = useState<Message[]>([]);
	const [input, setInput] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const messagesEndRef = useRef<HTMLDivElement>(null);

	const scrollToBottom = () => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	};

	useEffect(() => {
		scrollToBottom();
	}, [messages]);

	const handleSend = async () => {
		if (!input.trim()) return;

		const userMessage: Message = {
			id: Date.now().toString(),
			role: "user",
			content: input,
			timestamp: new Date(),
		};

		setMessages((prev) => [...prev, userMessage]);
		setInput("");
		setIsLoading(true);

		// Simulate AI response
		setTimeout(() => {
			const aiMessage: Message = {
				id: (Date.now() + 1).toString(),
				role: "assistant",
				content: "I'm here to help you with your assigned projects. How can I assist you today?",
				timestamp: new Date(),
				confidence: 0.95,
			};
			setMessages((prev) => [...prev, aiMessage]);
			setIsLoading(false);
		}, 1000);
	};

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Brain AI Assistant</h1>
					<Text className="text-gray-600 mt-1">
						AI-powered assistant for your assigned projects
					</Text>
				</div>
				<Button onClick={() => navigate(`${basePath}/dashboard`)}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			<Card className="h-[600px] flex flex-col">
				<CardHeader>
					<CardTitle>Chat with AI Assistant</CardTitle>
				</CardHeader>
				<CardContent className="flex-1 flex flex-col">
					<ScrollArea className="flex-1 mb-4">
						<div className="space-y-4">
							{messages.length === 0 && (
								<div className="text-center py-8 text-muted-foreground">
									<Icon icon="solar:brain-bold-duotone" size={48} className="mx-auto mb-2 opacity-50" />
									<p>Start a conversation with the AI assistant</p>
								</div>
							)}
							{messages.map((message) => (
								<div
									key={message.id}
									className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
								>
									<div
										className={`max-w-[80%] rounded-lg p-4 ${
											message.role === "user"
												? "bg-blue-500 text-white"
												: "bg-gray-100 text-gray-900"
										}`}
									>
										<Text>{message.content}</Text>
										{message.confidence && (
											<Text variant="caption" className="mt-1 opacity-70">
												Confidence: {Math.round(message.confidence * 100)}%
											</Text>
										)}
									</div>
								</div>
							))}
							{isLoading && (
								<div className="flex justify-start">
									<div className="bg-gray-100 rounded-lg p-4">
										<Text>Thinking...</Text>
									</div>
								</div>
							)}
							<div ref={messagesEndRef} />
						</div>
					</ScrollArea>
					<div className="flex gap-2">
						<Input
							value={input}
							onChange={(e) => setInput(e.target.value)}
							onKeyPress={(e) => e.key === "Enter" && handleSend()}
							placeholder="Type your message..."
						/>
						<Button onClick={handleSend} disabled={isLoading}>
							<Icon icon="solar:plain-2-bold-duotone" size={16} />
						</Button>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
