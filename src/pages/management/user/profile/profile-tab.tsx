import { Icon } from "@/components/icon";
import staffService from "@/api/services/staffService";
import { useStaffActions, useStaffInfo } from "@/store/staffStore";
import { Button } from "@/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/ui/dialog";
import { useState } from "react";
import { toast } from "sonner";
import { useImageViewController } from "@/components/image-viewer";

// Simple client-side image compressor (canvas-based)
function compressImage(file: File, maxWidth: number = 800, quality: number = 0.7): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => {
			const img = new Image();
			img.onload = () => {
				const scale = Math.min(1, maxWidth / img.width);
				const width = Math.round(img.width * scale);
				const height = Math.round(img.height * scale);
				const canvas = document.createElement("canvas");
				canvas.width = width;
				canvas.height = height;
				const ctx = canvas.getContext("2d");
				if (!ctx) return reject(new Error("Canvas not supported"));
				ctx.drawImage(img, 0, 0, width, height);
				const dataUrl = canvas.toDataURL("image/jpeg", quality);
				resolve(dataUrl);
			};
			img.onerror = () => reject(new Error("Invalid image"));
			img.src = reader.result as string;
		};
		reader.onerror = () => reject(new Error("Failed to read file"));
		reader.readAsDataURL(file);
	});
}

export default function ProfileTab() {
	const staff = useStaffInfo();
	const { setStaffInfo } = useStaffActions();

	const [isImageOpen, setIsImageOpen] = useState(false);
	const [saving, setSaving] = useState(false);
	const [formData, setFormData] = useState({
		firstName: staff.firstName || "",
		lastName: staff.lastName || "",
		email: staff.email || "",
		phone: staff.phone || "",
		position: staff.position || "",
		notes: (staff as any).notes || "",
	});

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
	};

	const handleSave = async () => {
		if (!staff.id) return;
		try {
			setSaving(true);
			const updated = await staffService.updateStaff(staff.id, {
				firstName: formData.firstName,
				lastName: formData.lastName,
				email: formData.email,
				phone: formData.phone,
				position: formData.position,
				notes: formData.notes,
			});
			const data = (updated as any)?.data || updated;
			setStaffInfo({ ...staff, ...data } as any);
			toast.success("Profile updated");
		} catch (err: any) {
			toast.error(err.message || "Failed to update profile");
		} finally {
			setSaving(false);
		}
	};

	const aboutItems = [
		{ icon: <Icon icon="fa-solid:user" size={18} />, label: "Full Name", val: `${formData.firstName} ${formData.lastName}`.trim() || staff.email || "—" },
		{ icon: <Icon icon="eos-icons:role-binding" size={18} />, label: "Role", val: (staff as any).role || "—" },
		{ icon: <Icon icon="ph:phone-fill" size={18} />, label: "Contact", val: formData.phone || "—" },
		{ icon: <Icon icon="ic:baseline-email" size={18} />, label: "Email", val: formData.email || "—" },
	];

	return (
		<div className="flex flex-col gap-4">
			<div className="grid grid-cols-1 gap-4 md:grid-cols-3">
				<Card className="col-span-1">
					<CardHeader>
						<CardTitle>About</CardTitle>
						<CardDescription>Basic profile information</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="flex flex-col gap-4">
							{aboutItems.map((item) => (
								<div className="flex" key={item.label}>
									<div className="mr-2">{item.icon}</div>
									<div className="mr-2">{item.label}:</div>
									<div className="opacity-50">{item.val}</div>
								</div>
							))}
						</div>
					</CardContent>
				</Card>

				<Card className="col-span-1 md:col-span-2">
					<CardHeader>
						<CardTitle>Edit Profile</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="grid grid-cols-1 md:grid-cols-2 gap-3">
							<Input name="firstName" value={formData.firstName} onChange={handleChange} placeholder="First name" />
							<Input name="lastName" value={formData.lastName} onChange={handleChange} placeholder="Last name" />
							<Input name="email" value={formData.email} onChange={handleChange} placeholder="Email" />
							<Input name="phone" value={formData.phone} onChange={handleChange} placeholder="Phone" />
							<Input name="position" value={formData.position} onChange={handleChange} placeholder="Position" />
							<Input name="notes" value={formData.notes} onChange={handleChange} placeholder="Notes" />
						</div>
						<div className="flex justify-end mt-4">
							<Button onClick={handleSave} disabled={saving}>{saving ? "Saving..." : "Save Changes"}</Button>
						</div>
					</CardContent>
				</Card>
			</div>

			<div className="flex flex-col gap-4">
				<Card>
					<CardHeader>
						<CardTitle>Profile Picture</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="flex items-center gap-4">
							<img
								src={staff.profileImage || (staff as any).avatar}
								alt="profile"
								className="h-16 w-16 rounded-full cursor-pointer hover:opacity-90 transition-opacity"
								onClick={() => {
									if (staff.profileImage || (staff as any).avatar) {
										openViewer(staff.profileImage || (staff as any).avatar, 'Profile Image');
									}
								}}
							/>
							<label className="ml-auto">
								<input
									type="file"
									accept="image/*"
									className="hidden"
									onChange={async (e) => {
										const file = e.target.files?.[0];
										if (!file || !staff.id) return;
										try {
											// Basic guard for huge files
											if (file.size > 5 * 1024 * 1024) {
												toast.error("Image is too large. Please choose a smaller file (<5MB)");
												return;
											}
											const base64 = await compressImage(file, 800, 0.7);
											const resp = await staffService.updateStaff(staff.id!, { profileImage: base64 });
											const data = (resp as any)?.data || resp;
											setStaffInfo({ ...staff, profileImage: data.profileImage } as any);
											toast.success("Profile image updated");
										} catch (err: any) {
											toast.error(err.message || "Failed to update image");
										}
									}}
								/>
								<Button asChild variant="outline" size="sm">
									<span>Change</span>
								</Button>
							</label>
						</div>
					</CardContent>
				</Card>
			</div>

			<Dialog open={isImageOpen} onOpenChange={setIsImageOpen}>
				<DialogContent className="max-w-3xl">
					<DialogHeader>
						<DialogTitle>Profile Image</DialogTitle>
					</DialogHeader>
					<img src={staff.profileImage || (staff as any).avatar} alt="profile" className="w-full h-auto rounded" />
				</DialogContent>
			</Dialog>
		</div>
	);
}
