import { useState } from "react";
import staffService from "@/api/services/staffService";
import { useStaffInfo, useStaffActions } from "@/store/staffStore";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/ui/form";
import { Input } from "@/ui/input";
import { toast } from "sonner";
import { useForm } from "react-hook-form";

interface ChangePasswordForm {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}

export default function SecurityTab() {
    const staff = useStaffInfo();
    const { setStaffInfo } = useStaffActions();
    const [loading, setLoading] = useState(false);

    const form = useForm<ChangePasswordForm>({
        defaultValues: {
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
        },
    });

    const onSubmit = async (values: ChangePasswordForm) => {
        if (!staff.id) return;
        if (values.newPassword !== values.confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }
        if (values.newPassword.length < 8) {
            toast.error("Password must be at least 8 characters long");
            return;
        }
        try {
            setLoading(true);
            await staffService.resetPassword(staff.id, values.newPassword);
            toast.success("Password updated successfully");
            setStaffInfo({ ...staff, passwordLastChanged: new Date().toISOString() } as any);
            form.reset();
        } catch (error: any) {
            toast.error(error.message || "Failed to update password");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Change Password</CardTitle>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="currentPassword"
                            rules={{ required: "Current password is required" }}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Current Password</FormLabel>
                                    <FormControl>
                                        <Input type="password" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="newPassword"
                            rules={{ required: "New password is required" }}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>New Password</FormLabel>
                                    <FormControl>
                                        <Input type="password" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="confirmPassword"
                            rules={{ required: "Confirm your new password" }}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Confirm Password</FormLabel>
                                    <FormControl>
                                        <Input type="password" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="flex justify-end">
                            <Button type="submit" disabled={loading}>{loading ? "Saving..." : "Update Password"}</Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}


