import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Text, Title } from "@/ui/typography";
import { useState } from "react";

// Mock data for system settings
const systemSettings = {
	company: {
		name: "HCC System",
		logo: "/logo.png",
		website: "https://slashadmin.com",
		email: "admin@slashadmin.com",
		phone: "+1 (555) 123-4567",
		address: "123 Business St, City, State 12345",
	},
	branding: {
		primaryColor: "#3B82F6",
		secondaryColor: "#10B981",
		accentColor: "#F59E0B",
		logoUrl: "/logo.png",
		faviconUrl: "/favicon.ico",
	},
	regional: {
		currency: "USD",
		language: "English",
		timezone: "America/New_York",
		dateFormat: "MM/DD/YYYY",
		timeFormat: "12 Hour",
	},
	notifications: {
		email: {
			enabled: true,
			server: "smtp.gmail.com",
			port: 587,
			username: "noreply@slashadmin.com",
			secure: true,
		},
		sms: {
			enabled: true,
			provider: "Twilio",
			apiKey: "••••••••••••••••",
		},
		push: {
			enabled: true,
			service: "Firebase",
		},
	},
	backup: {
		enabled: true,
		frequency: "Daily",
		time: "02:00",
		retention: "30 days",
		location: "AWS S3",
	},
	security: {
		twoFactor: true,
		sessionTimeout: 30,
		passwordPolicy: "Strong",
		loginAttempts: 5,
	},
};

const currencies = ["USD", "EUR", "GBP", "JPY", "CAD", "AUD", "CHF", "CNY"];
const languages = ["English", "Spanish", "French", "German", "Italian", "Portuguese", "Chinese", "Japanese"];
const timezones = [
	"America/New_York",
	"America/Chicago",
	"America/Denver",
	"America/Los_Angeles",
	"Europe/London",
	"Europe/Paris",
	"Europe/Berlin",
	"Asia/Tokyo",
	"Asia/Shanghai",
];
const dateFormats = ["MM/DD/YYYY", "DD/MM/YYYY", "YYYY-MM-DD", "DD-MM-YYYY"];
const timeFormats = ["12 Hour", "24 Hour"];
const backupFrequencies = ["Hourly", "Daily", "Weekly", "Monthly"];
const retentionPeriods = ["7 days", "30 days", "90 days", "1 year"];
const passwordPolicies = ["Basic", "Strong", "Very Strong"];

export default function SystemSettings() {
	const [activeTab, setActiveTab] = useState("company");
	const [settings, setSettings] = useState(systemSettings);
	const [hasChanges, setHasChanges] = useState(false);

	const handleSettingChange = (section: string, field: string, value: any) => {
		setSettings((prev) => ({
			...prev,
			[section]: {
				...prev[section as keyof typeof prev],
				[field]: value,
			},
		}));
		setHasChanges(true);
	};

	const handleSave = () => {
		// Save settings logic here
		setHasChanges(false);
		console.log("Settings saved:", settings);
	};

	const handleReset = () => {
		setSettings(systemSettings);
		setHasChanges(false);
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<Title as="h1" className="text-3xl font-bold">
						System Settings
					</Title>
					<Text className="text-muted-foreground">
						Configure company branding, regional settings, and system preferences
					</Text>
				</div>
				<div className="flex items-center gap-2">
					{hasChanges && (
						<Button variant="outline" onClick={handleReset}>
							Reset Changes
						</Button>
					)}
					<Button onClick={handleSave} disabled={!hasChanges}>
						Save Settings
					</Button>
				</div>
			</div>

			{/* Tabs */}
			<div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
				<Button
					variant={activeTab === "company" ? "default" : "ghost"}
					onClick={() => setActiveTab("company")}
					className="flex items-center gap-2"
				>
					<Icon icon="solar:buildings-bold-duotone" size={16} />
					Company Info
				</Button>
				<Button
					variant={activeTab === "branding" ? "default" : "ghost"}
					onClick={() => setActiveTab("branding")}
					className="flex items-center gap-2"
				>
					<Icon icon="solar:palette-bold-duotone" size={16} />
					Branding
				</Button>
				<Button
					variant={activeTab === "regional" ? "default" : "ghost"}
					onClick={() => setActiveTab("regional")}
					className="flex items-center gap-2"
				>
					<Icon icon="solar:globe-bold-duotone" size={16} />
					Regional
				</Button>
				<Button
					variant={activeTab === "notifications" ? "default" : "ghost"}
					onClick={() => setActiveTab("notifications")}
					className="flex items-center gap-2"
				>
					<Icon icon="solar:bell-bold-duotone" size={16} />
					Notifications
				</Button>
				<Button
					variant={activeTab === "backup" ? "default" : "ghost"}
					onClick={() => setActiveTab("backup")}
					className="flex items-center gap-2"
				>
					<Icon icon="solar:database-bold-duotone" size={16} />
					Backup
				</Button>
				<Button
					variant={activeTab === "security" ? "default" : "ghost"}
					onClick={() => setActiveTab("security")}
					className="flex items-center gap-2"
				>
					<Icon icon="solar:shield-bold-duotone" size={16} />
					Security
				</Button>
			</div>

			{/* Company Info Tab */}
			{activeTab === "company" && (
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Icon icon="solar:buildings-bold-duotone" size={20} />
								Company Information
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div>
								<Text className="font-medium mb-2">Company Name *</Text>
								<Input
									value={settings.company.name}
									onChange={(e) => handleSettingChange("company", "name", e.target.value)}
									placeholder="Enter company name"
								/>
							</div>
							<div>
								<Text className="font-medium mb-2">Website</Text>
								<Input
									value={settings.company.website}
									onChange={(e) => handleSettingChange("company", "website", e.target.value)}
									placeholder="https://company.com"
								/>
							</div>
							<div>
								<Text className="font-medium mb-2">Email</Text>
								<Input
									value={settings.company.email}
									onChange={(e) => handleSettingChange("company", "email", e.target.value)}
									placeholder="admin@company.com"
								/>
							</div>
							<div>
								<Text className="font-medium mb-2">Phone</Text>
								<Input
									value={settings.company.phone}
									onChange={(e) => handleSettingChange("company", "phone", e.target.value)}
									placeholder="+1 (555) 123-4567"
								/>
							</div>
							<div>
								<Text className="font-medium mb-2">Address</Text>
								<textarea
									className="w-full h-20 p-3 border rounded-md resize-none"
									value={settings.company.address}
									onChange={(e) => handleSettingChange("company", "address", e.target.value)}
									placeholder="Enter company address"
								/>
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Icon icon="solar:gallery-bold-duotone" size={20} />
								Company Logo
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="flex items-center gap-4">
								<div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center">
									<Icon icon="solar:gallery-bold-duotone" size={32} className="text-gray-400" />
								</div>
								<div className="flex-1">
									<Text className="font-medium mb-2">Upload Logo</Text>
									<Input type="file" accept="image/*" />
									<Text variant="body2" className="text-muted-foreground">
										Recommended: 200x200px, PNG or JPG
									</Text>
								</div>
							</div>
							<div>
								<Text className="font-medium mb-2">Logo URL</Text>
								<Input
									value={settings.company.logo}
									onChange={(e) => handleSettingChange("company", "logo", e.target.value)}
									placeholder="/logo.png"
								/>
							</div>
						</CardContent>
					</Card>
				</div>
			)}

			{/* Branding Tab */}
			{activeTab === "branding" && (
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Icon icon="solar:palette-bold-duotone" size={20} />
								Color Scheme
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div>
								<Text className="font-medium mb-2">Primary Color</Text>
								<div className="flex items-center gap-2">
									<Input
										type="color"
										value={settings.branding.primaryColor}
										onChange={(e) => handleSettingChange("branding", "primaryColor", e.target.value)}
										className="w-12 h-10 p-1"
									/>
									<Input
										value={settings.branding.primaryColor}
										onChange={(e) => handleSettingChange("branding", "primaryColor", e.target.value)}
										placeholder="#3B82F6"
									/>
								</div>
							</div>
							<div>
								<Text className="font-medium mb-2">Secondary Color</Text>
								<div className="flex items-center gap-2">
									<Input
										type="color"
										value={settings.branding.secondaryColor}
										onChange={(e) => handleSettingChange("branding", "secondaryColor", e.target.value)}
										className="w-12 h-10 p-1"
									/>
									<Input
										value={settings.branding.secondaryColor}
										onChange={(e) => handleSettingChange("branding", "secondaryColor", e.target.value)}
										placeholder="#10B981"
									/>
								</div>
							</div>
							<div>
								<Text className="font-medium mb-2">Accent Color</Text>
								<div className="flex items-center gap-2">
									<Input
										type="color"
										value={settings.branding.accentColor}
										onChange={(e) => handleSettingChange("branding", "accentColor", e.target.value)}
										className="w-12 h-10 p-1"
									/>
									<Input
										value={settings.branding.accentColor}
										onChange={(e) => handleSettingChange("branding", "accentColor", e.target.value)}
										placeholder="#F59E0B"
									/>
								</div>
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Icon icon="solar:gallery-bold-duotone" size={20} />
								Brand Assets
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div>
								<Text className="font-medium mb-2">Logo URL</Text>
								<Input
									value={settings.branding.logoUrl}
									onChange={(e) => handleSettingChange("branding", "logoUrl", e.target.value)}
									placeholder="/logo.png"
								/>
							</div>
							<div>
								<Text className="font-medium mb-2">Favicon URL</Text>
								<Input
									value={settings.branding.faviconUrl}
									onChange={(e) => handleSettingChange("branding", "faviconUrl", e.target.value)}
									placeholder="/favicon.ico"
								/>
							</div>
							<div className="p-4 bg-gray-50 rounded-lg">
								<Text className="font-medium mb-2">Preview</Text>
								<div className="flex items-center gap-3">
									<div className="w-8 h-8 bg-gray-200 rounded"></div>
									<Text className="font-semibold">HCC System</Text>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			)}

			{/* Regional Tab */}
			{activeTab === "regional" && (
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:globe-bold-duotone" size={20} />
							Regional Settings
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
							<div className="space-y-4">
								<div>
									<Text className="font-medium mb-2">Currency</Text>
									<Select
										value={settings.regional.currency}
										onValueChange={(value) => handleSettingChange("regional", "currency", value)}
									>
										<SelectTrigger>
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											{currencies.map((currency) => (
												<SelectItem key={currency} value={currency}>
													{currency}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
								<div>
									<Text className="font-medium mb-2">Language</Text>
									<Select
										value={settings.regional.language}
										onValueChange={(value) => handleSettingChange("regional", "language", value)}
									>
										<SelectTrigger>
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											{languages.map((language) => (
												<SelectItem key={language} value={language}>
													{language}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
								<div>
									<Text className="font-medium mb-2">Timezone</Text>
									<Select
										value={settings.regional.timezone}
										onValueChange={(value) => handleSettingChange("regional", "timezone", value)}
									>
										<SelectTrigger>
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											{timezones.map((timezone) => (
												<SelectItem key={timezone} value={timezone}>
													{timezone}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
							</div>
							<div className="space-y-4">
								<div>
									<Text className="font-medium mb-2">Date Format</Text>
									<Select
										value={settings.regional.dateFormat}
										onValueChange={(value) => handleSettingChange("regional", "dateFormat", value)}
									>
										<SelectTrigger>
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											{dateFormats.map((format) => (
												<SelectItem key={format} value={format}>
													{format}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
								<div>
									<Text className="font-medium mb-2">Time Format</Text>
									<Select
										value={settings.regional.timeFormat}
										onValueChange={(value) => handleSettingChange("regional", "timeFormat", value)}
									>
										<SelectTrigger>
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											{timeFormats.map((format) => (
												<SelectItem key={format} value={format}>
													{format}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
								<div className="p-4 bg-gray-50 rounded-lg">
									<Text className="font-medium mb-2">Preview</Text>
									<Text variant="body2" className="text-muted-foreground">
										Date: {new Date().toLocaleDateString()}
										<br />
										Time: {new Date().toLocaleTimeString()}
										<br />
										Currency: $1,234.56
									</Text>
								</div>
							</div>
						</div>
					</CardContent>
				</Card>
			)}

			{/* Notifications Tab */}
			{activeTab === "notifications" && (
				<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Icon icon="solar:letter-unread-bold-duotone" size={20} />
								Email Settings
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="flex items-center justify-between">
								<Text className="font-medium">Enable Email</Text>
								<input
									type="checkbox"
									checked={settings.notifications.email.enabled}
									onChange={(e) =>
										handleSettingChange("notifications", "email", {
											...settings.notifications.email,
											enabled: e.target.checked,
										})
									}
								/>
							</div>
							<div>
								<Text className="font-medium mb-2">SMTP Server</Text>
								<Input
									value={settings.notifications.email.server}
									onChange={(e) =>
										handleSettingChange("notifications", "email", {
											...settings.notifications.email,
											server: e.target.value,
										})
									}
									placeholder="smtp.gmail.com"
								/>
							</div>
							<div>
								<Text className="font-medium mb-2">Port</Text>
								<Input
									type="number"
									value={settings.notifications.email.port}
									onChange={(e) =>
										handleSettingChange("notifications", "email", {
											...settings.notifications.email,
											port: parseInt(e.target.value),
										})
									}
									placeholder="587"
								/>
							</div>
							<div>
								<Text className="font-medium mb-2">Username</Text>
								<Input
									value={settings.notifications.email.username}
									onChange={(e) =>
										handleSettingChange("notifications", "email", {
											...settings.notifications.email,
											username: e.target.value,
										})
									}
									placeholder="noreply@company.com"
								/>
							</div>
							<div className="flex items-center justify-between">
								<Text className="font-medium">Use SSL/TLS</Text>
								<input
									type="checkbox"
									checked={settings.notifications.email.secure}
									onChange={(e) =>
										handleSettingChange("notifications", "email", {
											...settings.notifications.email,
											secure: e.target.checked,
										})
									}
								/>
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Icon icon="solar:phone-bold-duotone" size={20} />
								SMS Settings
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="flex items-center justify-between">
								<Text className="font-medium">Enable SMS</Text>
								<input
									type="checkbox"
									checked={settings.notifications.sms.enabled}
									onChange={(e) =>
										handleSettingChange("notifications", "sms", {
											...settings.notifications.sms,
											enabled: e.target.checked,
										})
									}
								/>
							</div>
							<div>
								<Text className="font-medium mb-2">Provider</Text>
								<Select
									value={settings.notifications.sms.provider}
									onValueChange={(value) =>
										handleSettingChange("notifications", "sms", { ...settings.notifications.sms, provider: value })
									}
								>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="Twilio">Twilio</SelectItem>
										<SelectItem value="AWS SNS">AWS SNS</SelectItem>
										<SelectItem value="SendGrid">SendGrid</SelectItem>
									</SelectContent>
								</Select>
							</div>
							<div>
								<Text className="font-medium mb-2">API Key</Text>
								<Input
									type="password"
									value={settings.notifications.sms.apiKey}
									onChange={(e) =>
										handleSettingChange("notifications", "sms", {
											...settings.notifications.sms,
											apiKey: e.target.value,
										})
									}
									placeholder="Enter API key"
								/>
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Icon icon="solar:bell-bold-duotone" size={20} />
								Push Notifications
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="flex items-center justify-between">
								<Text className="font-medium">Enable Push</Text>
								<input
									type="checkbox"
									checked={settings.notifications.push.enabled}
									onChange={(e) =>
										handleSettingChange("notifications", "push", {
											...settings.notifications.push,
											enabled: e.target.checked,
										})
									}
								/>
							</div>
							<div>
								<Text className="font-medium mb-2">Service</Text>
								<Select
									value={settings.notifications.push.service}
									onValueChange={(value) =>
										handleSettingChange("notifications", "push", { ...settings.notifications.push, service: value })
									}
								>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="Firebase">Firebase</SelectItem>
										<SelectItem value="OneSignal">OneSignal</SelectItem>
										<SelectItem value="Pusher">Pusher</SelectItem>
									</SelectContent>
								</Select>
							</div>
						</CardContent>
					</Card>
				</div>
			)}

			{/* Backup Tab */}
			{activeTab === "backup" && (
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:database-bold-duotone" size={20} />
							Backup & Restore
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
							<div className="space-y-4">
								<div className="flex items-center justify-between">
									<Text className="font-medium">Enable Auto Backup</Text>
									<input
										type="checkbox"
										checked={settings.backup.enabled}
										onChange={(e) => handleSettingChange("backup", "enabled", e.target.checked)}
									/>
								</div>
								<div>
									<Text className="font-medium mb-2">Backup Frequency</Text>
									<Select
										value={settings.backup.frequency}
										onValueChange={(value) => handleSettingChange("backup", "frequency", value)}
									>
										<SelectTrigger>
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											{backupFrequencies.map((frequency) => (
												<SelectItem key={frequency} value={frequency}>
													{frequency}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
								<div>
									<Text className="font-medium mb-2">Backup Time</Text>
									<Input
										type="time"
										value={settings.backup.time}
										onChange={(e) => handleSettingChange("backup", "time", e.target.value)}
									/>
								</div>
								<div>
									<Text className="font-medium mb-2">Retention Period</Text>
									<Select
										value={settings.backup.retention}
										onValueChange={(value) => handleSettingChange("backup", "retention", value)}
									>
										<SelectTrigger>
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											{retentionPeriods.map((period) => (
												<SelectItem key={period} value={period}>
													{period}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
							</div>
							<div className="space-y-4">
								<div>
									<Text className="font-medium mb-2">Backup Location</Text>
									<Select
										value={settings.backup.location}
										onValueChange={(value) => handleSettingChange("backup", "location", value)}
									>
										<SelectTrigger>
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="AWS S3">AWS S3</SelectItem>
											<SelectItem value="Google Drive">Google Drive</SelectItem>
											<SelectItem value="Dropbox">Dropbox</SelectItem>
											<SelectItem value="Local Storage">Local Storage</SelectItem>
										</SelectContent>
									</Select>
								</div>
								<div className="p-4 bg-gray-50 rounded-lg">
									<Text className="font-medium mb-2">Last Backup</Text>
									<Text variant="body2" className="text-muted-foreground">
										February 14, 2024 at 2:00 AM
										<br />
										Size: 2.3 GB
										<br />
										Status: Success
									</Text>
								</div>
								<div className="flex gap-2">
									<Button variant="outline" className="flex-1">
										<Icon icon="solar:download-bold-duotone" size={16} className="mr-2" />
										Backup Now
									</Button>
									<Button variant="outline" className="flex-1">
										<Icon icon="solar:upload-bold-duotone" size={16} className="mr-2" />
										Restore
									</Button>
								</div>
							</div>
						</div>
					</CardContent>
				</Card>
			)}

			{/* Security Tab */}
			{activeTab === "security" && (
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:shield-bold-duotone" size={20} />
							Security Settings
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
							<div className="space-y-4">
								<div className="flex items-center justify-between">
									<Text className="font-medium">Two-Factor Authentication</Text>
									<input
										type="checkbox"
										checked={settings.security.twoFactor}
										onChange={(e) => handleSettingChange("security", "twoFactor", e.target.checked)}
									/>
								</div>
								<div>
									<Text className="font-medium mb-2">Session Timeout (minutes)</Text>
									<Input
										type="number"
										value={settings.security.sessionTimeout}
										onChange={(e) => handleSettingChange("security", "sessionTimeout", parseInt(e.target.value))}
										placeholder="30"
									/>
								</div>
								<div>
									<Text className="font-medium mb-2">Password Policy</Text>
									<Select
										value={settings.security.passwordPolicy}
										onValueChange={(value) => handleSettingChange("security", "passwordPolicy", value)}
									>
										<SelectTrigger>
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											{passwordPolicies.map((policy) => (
												<SelectItem key={policy} value={policy}>
													{policy}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
								<div>
									<Text className="font-medium mb-2">Max Login Attempts</Text>
									<Input
										type="number"
										value={settings.security.loginAttempts}
										onChange={(e) => handleSettingChange("security", "loginAttempts", parseInt(e.target.value))}
										placeholder="5"
									/>
								</div>
							</div>
							<div className="space-y-4">
								<div className="p-4 bg-gray-50 rounded-lg">
									<Text className="font-medium mb-2">Security Status</Text>
									<div className="space-y-2">
										<div className="flex items-center justify-between">
											<Text variant="body2">Two-Factor Auth</Text>
											<Badge
												className={
													settings.security.twoFactor ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
												}
											>
												{settings.security.twoFactor ? "Enabled" : "Disabled"}
											</Badge>
										</div>
										<div className="flex items-center justify-between">
											<Text variant="body2">Password Policy</Text>
											<Badge className="bg-blue-100 text-blue-800">{settings.security.passwordPolicy}</Badge>
										</div>
										<div className="flex items-center justify-between">
											<Text variant="body2">Session Timeout</Text>
											<Badge className="bg-blue-100 text-blue-800">{settings.security.sessionTimeout} min</Badge>
										</div>
									</div>
								</div>
								<div className="flex gap-2">
									<Button variant="outline" className="flex-1">
										<Icon icon="solar:key-bold-duotone" size={16} className="mr-2" />
										Reset Passwords
									</Button>
									<Button variant="outline" className="flex-1">
										<Icon icon="solar:shield-check-bold-duotone" size={16} className="mr-2" />
										Security Audit
									</Button>
								</div>
							</div>
						</div>
					</CardContent>
				</Card>
			)}
		</div>
	);
}
