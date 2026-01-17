import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import type { StaffSignInReq } from "@/api/services/staffAuthService";
import { GLOBAL_CONFIG } from "@/global-config";
import { useStaffSignIn } from "@/store/staffStore";
import { Button } from "@/ui/button";
import { Checkbox } from "@/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/ui/form";
import { Input } from "@/ui/input";
import { cn } from "@/utils";
import { Icon } from "@/components/icon";
import { LoginStateEnum, useLoginStateContext } from "./providers/login-provider";

export function LoginForm({ className, ...props }: React.ComponentPropsWithoutRef<"form">) {
	const { t } = useTranslation();
	const [loading, setLoading] = useState(false);
	const [remember, setRemember] = useState(true);
	const [showPassword, setShowPassword] = useState(false);
	const navigatge = useNavigate();

	const { loginState, setLoginState } = useLoginStateContext();
	const signIn = useStaffSignIn();

	const form = useForm<StaffSignInReq>({
		defaultValues: {
			email: "",
			password: "",
		},
	});

	if (loginState !== LoginStateEnum.LOGIN) return null;

	const handleFinish = async (values: StaffSignInReq) => {
		setLoading(true);
		console.log('Login attempt with:', { email: values.email });
		
		try {
			// Validate input
			if (!values.email || !values.password) {
				toast.error("Please enter both email and password.", {
					closeButton: true,
				});
				return;
			}
			
			// Authenticate with backend
			const response = await signIn(values);
			console.log('Authentication response:', response);
			
			// Get staff info from the response
			const staffInfo = response?.data;
			console.log('Staff info:', staffInfo);
			
			// Validate staff info
			if (!staffInfo || !staffInfo.id) {
				toast.error("Invalid response from server. Please try again.", {
					closeButton: true,
				});
				return;
			}
			
			// Check if user is active
			if (staffInfo.status !== 'active') {
				console.log('Account not active:', staffInfo.status);
				toast.error("Account is not active. Please contact administrator.", {
					closeButton: true,
				});
				return;
			}
			
		// Route based on control panel assignment first, then user role (case-insensitive check)
		// Support both camelCase and snake_case for controlPanel (check both property names)
		const controlPanelRaw = (staffInfo as any).controlPanel || (staffInfo as any).control_panel || '';
		const controlPanel = String(controlPanelRaw).toLowerCase().trim();
		const userRole = staffInfo.role || '';
		const roleLower = userRole.toLowerCase();
		console.log('[LOGIN] User role:', userRole, 'Normalized:', roleLower, 'Control Panel (raw):', controlPanelRaw, 'Control Panel (normalized):', controlPanel);
		console.log('[LOGIN] Full staffInfo:', JSON.stringify(staffInfo, null, 2));
		
		// Check control panel assignment first (highest priority)
		// 1) Finance Department Control Panel
		const isFinanceDepartment =
			controlPanel === 'finance-department' ||
			controlPanel === 'finance_department' ||
			controlPanel.includes('finance department');

		if (isFinanceDepartment) {
			console.log('[LOGIN] ✅ Finance Department control panel detected! Redirecting to finance dashboard');
			toast.success("Login successful! Redirecting to Finance Department Control Panel...", {
				closeANDLError: true,
			});
			navigatge('/finance/dashboard', { replace: true });
			return;
		}

		// 2) Finance Control Panel (non-project)
		const isFinanceControlPanel =
			controlPanel === 'finance' ||
			controlPanel.includes('finance control');

		if (isFinanceControlPanel) {
			console.log('[LOGIN] ✅ Finance control panel detected! Redirecting to finance dashboard');
			toast.success("Login successful! Redirecting to Finance Control Panel...", {
				closeButton: true,
			});
			navigatge('/finance/dashboard', { replace: true });
			return;
		}

		// 3) Finance Project Control Panel
		const isFinanceProjectControl =
			controlPanel === 'finance-project' ||
			controlPanel === 'finance_project' ||
			controlPanel.includes('finance project');

		if (isFinanceProjectControl) {
			console.log('[LOGIN] ✅ Finance Project control panel detected! Redirecting to finance-project dashboard');
			toast.success("Login successful! Redirecting to Finance Project Control Panel...", {
				closeButton: true,
			});
			navigatge('/finance-project/dashboard', { replace: true });
			return;
		}

		// 4) Logistics Control Panel
		const isLogisticControl =
			controlPanel === 'logistic' ||
			controlPanel === 'logistics' ||
			controlPanel.includes('logistic');

		if (isLogisticControl) {
			console.log('[LOGIN] ✅ Logistics control panel detected! Redirecting to logistics dashboard');
			toast.success("Login successful! Redirecting to Logistics Control Panel...", {
				closeButton: true,
			});
			navigatge('/logistic/dashboard', { replace: true });
			return;
		}

		// 5) Logistics Project Control Panel
		const isLogisticProjectControl =
			controlPanel === 'logistic-project' ||
			controlPanel === 'logistic_project' ||
			controlPanel.includes('logistic project');

		if (isLogisticProjectControl) {
			console.log('[LOGIN] ✅ Logistics Project control panel detected! Redirecting to logistic-project dashboard');
			toast.success("Login successful! Redirecting to Logistics Project Control Panel...", {
				closeButton: true,
			});
			navigatge('/logistic-project/dashboard', { replace: true });
			return;
		}

		// 6) Department Director Control Panel
		const isDepartmentDirectorControl =
			controlPanel === 'department-director' ||
			controlPanel === 'department_director' ||
			controlPanel.includes('department director');

		if (isDepartmentDirectorControl) {
			console.log('[LOGIN] ✅ Department Director control panel detected! Redirecting to department director dashboard');
			toast.success("Login successful! Redirecting to Department Director Control Panel...", {
				closeButton: true,
			});
			navigatge('/department-director/dashboard', { replace: true });
			return;
		}

		// 7) Project Manager Control Panel
		const isProjectManagerControl =
			controlPanel === 'project-manager' ||
			controlPanel === 'project_manager' ||
			controlPanel.includes('project manager');

		if (isProjectManagerControl) {
			console.log('[LOGIN] ✅ Project Manager control panel detected! Redirecting to project manager dashboard');
			toast.success("Login successful! Redirecting to Project Manager Control Panel...", {
				closeButton: true,
			});
			navigatge('/project-manager/dashboard', { replace: true });
			return;
		}

		// 8) Team Skills Control Panel
		// Support multiple variations: 'team-skills', 'team_skills', 'team skills', 'teamskills', 'team skills control panel'
		const isTeamSkills = 
			controlPanel === 'team-skills' || 
			controlPanel === 'team_skills' || 
			controlPanel === 'team skills' ||
			controlPanel === 'teamskills' ||
			controlPanel.includes('team skills') ||
			controlPanel.includes('team-skills') ||
			controlPanel.includes('team_skills');
		
		if (isTeamSkills) {
			console.log('[LOGIN] ✅ Team Skills control panel detected! Redirecting to team-skills dashboard');
			toast.success("Login successful! Redirecting to Team Skills Control Panel...", {
				closeButton: true,
			});
			navigatge('/team-skills/dashboard', { replace: true });
			return; // Important: return early to prevent further routing
		}
		
		// 9) Employee control panel
		const isEmployee = 
			controlPanel === 'employee' || 
			controlPanel === 'employees' ||
			controlPanel.includes('employee');
		
		if (isEmployee) {
			console.log('[LOGIN] ✅ Employee control panel detected! Redirecting to employee dashboard');
			toast.success("Login successful! Redirecting to Employee Control Panel...", {
				closeButton: true,
			});
			navigatge('/employee/dashboard', { replace: true });
			return;
		}
		
		// 10) Driver control panel
		const isDriver = 
			controlPanel === 'driver' || 
			controlPanel === 'drivers' ||
			controlPanel.includes('driver');
		
		if (isDriver) {
			console.log('[LOGIN] ✅ Driver control panel detected! Redirecting to driver dashboard');
			toast.success("Login successful! Redirecting to Driver Control Panel...", {
				closeButton: true,
			});
			navigatge('/driver/dashboard', { replace: true });
			return;
		}
		
		// Only check roles if control panel is not set or doesn't match any specific control panel
		if (roleLower === 'superadmin' || roleLower === 'super admin') {
			console.log('Redirecting Superadmin user to superadmin dashboard');
			toast.success("Login successful! Redirecting to SuperAdmin Dashboard...", {
				closeButton: true,
			});
			navigatge('/dashboard', { replace: true });
		} else if (roleLower === 'finance') {
			console.log('Redirecting Finance user to finance dashboard');
			toast.success("Login successful! Redirecting to Finance Dashboard...", {
				closeButton: true,
			});
			navigatge('/finance/dashboard', { replace: true });
		} else if (roleLower === 'logistic' || roleLower === 'logistics') {
			console.log('Redirecting Logistic user to logistic dashboard');
			toast.success("Login successful! Redirecting to Logistics Dashboard...", {
				closeButton: true,
			});
			navigatge('/logistic/dashboard', { replace: true });
		} else if (roleLower === 'logisticproject') {
			console.log('Redirecting LogisticProject user to logistic-project dashboard');
			toast.success("Login successful! Redirecting to Project Implementation Dashboard...", {
				closeButton: true,
			});
			navigatge('/logistic-project/dashboard', { replace: true });
		} else if (roleLower === 'financeproject') {
			console.log('Redirecting FinanceProject user to finance-project dashboard');
			toast.success("Login successful! Redirecting to Financial Overview Dashboard...", {
				closeButton: true,
			});
			navigatge('/finance-project/dashboard', { replace: true });
		} else if (roleLower === 'department director') {
			console.log('Redirecting Department Director user to department director dashboard');
			toast.success("Login successful! Redirecting to Department Director Dashboard...", {
				closeButton: true,
			});
			navigatge('/department-director/dashboard', { replace: true });
		} else if (roleLower === 'project manager' || roleLower === 'projectmanager') {
			// Only redirect to project manager if control panel is not set or is project-manager
			// Control panel assignment takes precedence over role
			if (!controlPanel || controlPanel === 'project-manager' || controlPanel === 'project_manager') {
				console.log('Redirecting Project Manager user to project manager dashboard');
				toast.success("Login successful! Redirecting to Project Manager Dashboard...", {
					closeButton: true,
				});
				navigatge('/project-manager/dashboard', { replace: true });
			} else {
				// Control panel takes precedence - redirect based on control panel
				console.log('[LOGIN] Control panel assignment takes precedence over role. Control Panel:', controlPanel, 'Role:', userRole);
				toast.success("Login successful! Redirecting to dashboard...", {
					closeButton: true,
				});
				navigatge('/dashboard', { replace: true });
			}
		} else {
			console.log('Redirecting to regular dashboard');
			toast.success("Login successful! Redirecting to dashboard...", {
				closeButton: true,
			});
			navigatge(GLOBAL_CONFIG.defaultRoute, { replace: true });
		}
			
		} catch (error: any) {
			console.error('Login error:', error);
			
			// Handle specific error cases
			if (error.message.includes('Invalid credentials') || error.message.includes('401')) {
				console.log('Invalid credentials error');
				toast.error("Bad credentials. Please check your email and password.", {
					closeButton: true,
				});
			} else if (error.message.includes('Account is not active')) {
				console.log('Account not active error');
				toast.error("Account is not active. Please contact administrator.", {
					closeButton: true,
				});
			} else if (error.message.includes('Network Error') || error.message.includes('ERR_NETWORK')) {
				console.log('Network error');
				toast.error("Network error. Please check your connection and try again.", {
					closeButton: true,
				});
			} else if (error.message.includes('Invalid staff data')) {
				console.log('Invalid staff data error');
				toast.error("Invalid response from server. Please try again.", {
					closeButton: true,
				});
			} else {
				console.log('Generic error:', error.message);
				toast.error(error.message || "Login failed. Please try again.", {
					closeButton: true,
				});
			}
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className={cn("flex flex-col gap-6", className)}>
			<Form {...form} {...props}>
				<form onSubmit={form.handleSubmit(handleFinish)} className="space-y-4">
					<div className="flex flex-col items-center gap-2 text-center">
						<h1 className="text-2xl font-bold">Staff Login</h1>
						<p className="text-balance text-sm text-muted-foreground">
							Enter your credentials to access the system
						</p>
					</div>

					<FormField
						control={form.control}
						name="email"
						rules={{ 
							required: "Email is required",
							pattern: {
								value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
								message: "Please enter a valid email address"
							}
						}}
						render={({ field }) => (
							<FormItem>
								<FormLabel>Email Address</FormLabel>
								<FormControl>
									<Input 
										type="email" 
										placeholder="Enter your email address" 
										{...field} 
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name="password"
						rules={{ required: "Password is required" }}
						render={({ field }) => (
							<FormItem>
								<FormLabel>Password</FormLabel>
								<FormControl>
									<div className="relative">
										<Input 
											type={showPassword ? "text" : "password"}
											placeholder="Enter your password" 
											{...field} 
											suppressHydrationWarning
											className="pr-10"
										/>
										<Button
											type="button"
											variant="ghost"
											size="sm"
											className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
											onClick={() => setShowPassword(!showPassword)}
											aria-label={showPassword ? "Hide password" : "Show password"}
										>
											<Icon 
												icon={showPassword ? "solar:eye-slash-bold-duotone" : "solar:eye-bold-duotone"}
												size={20}
												className="text-muted-foreground hover:text-foreground transition-colors"
											/>
										</Button>
									</div>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					{/* 记住我/忘记密码 */}
					<div className="flex flex-row justify-between">
						<div className="flex items-center space-x-2">
							<Checkbox
								id="remember"
								checked={remember}
								onCheckedChange={(checked) => setRemember(checked === "indeterminate" ? false : checked)}
							/>
							<label
								htmlFor="remember"
								className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
							>
								{t("sys.login.rememberMe")}
							</label>
						</div>
						<Button variant="link" onClick={() => setLoginState(LoginStateEnum.RESET_PASSWORD)} size="sm">
							{t("sys.login.forgetPassword")}
						</Button>
					</div>

					{/* 登录按钮 */}
					<Button type="submit" className="w-full" disabled={loading}>
						{loading && <Loader2 className="animate-spin mr-2" />}
						{loading ? "Authenticating..." : "Sign In"}
					</Button>

					{/* 注册 */}
					<div className="text-center text-sm">
						{t("sys.login.noAccount")}
						<Button variant="link" className="px-1" onClick={() => setLoginState(LoginStateEnum.REGISTER)}>
							{t("sys.login.signUpFormTitle")}
						</Button>
					</div>
				</form>
			</Form>
		</div>
	);
}

export default LoginForm;
