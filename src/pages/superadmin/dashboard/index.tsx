import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Icon } from "@/components/icon";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/ui/avatar";
import { useStaffInfo, useStaffSignOut } from "@/store/staffStore";
import { toast } from "sonner";
import staffService from "@/api/services/staffService";
import type { StaffUser } from "@/api/services/staffService";

// SuperAdmin Dashboard Statistics
interface SuperAdminStats {
  totalStaff: number;
  activeStaff: number;
  pendingStaff: number;
  inactiveStaff: number;
  totalDepartments: number;
  totalRoles: number;
  recentLogins: number;
  systemHealth: string;
}

export default function SuperAdminDashboard() {
  const navigate = useNavigate();
  const staffInfo = useStaffInfo();
  const signOut = useStaffSignOut();
  const [stats, setStats] = useState<SuperAdminStats>({
    totalStaff: 0,
    activeStaff: 0,
    pendingStaff: 0,
    inactiveStaff: 0,
    totalDepartments: 0,
    totalRoles: 0,
    recentLogins: 0,
    systemHealth: "Good"
  });
  const [recentStaff, setRecentStaff] = useState<StaffUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load dashboard data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      
      // Load staff statistics
      const staffStats = await staffService.getStaffStats();
      setStats(prev => ({
        ...prev,
        totalStaff: staffStats.data.total,
        activeStaff: staffStats.data.active,
        pendingStaff: staffStats.data.pending,
        inactiveStaff: staffStats.data.inactive,
        recentLogins: staffStats.data.active // Approximate recent logins
      }));

      // Load recent staff members
      const staffList = await staffService.getStaffList({ limit: 5 });
      setRecentStaff(staffList.data || []);

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/auth/login');
      toast.success('Signed out successfully');
    } catch (error) {
      console.error('Sign out error:', error);
      toast.error('Failed to sign out');
    }
  };

  const quickActions = [
    {
      title: "Manage Staff",
      description: "View and manage all staff members",
      icon: "solar:users-group-rounded-bold-duotone",
      color: "bg-blue-500",
      onClick: () => navigate('/teams/staff-users')
    },
    {
      title: "Manage Departments",
      description: "Organize staff by departments",
      icon: "solar:buildings-bold-duotone",
      color: "bg-green-500",
      onClick: () => navigate('/teams/departments')
    },
    {
      title: "Manage Roles",
      description: "Configure staff roles and permissions",
      icon: "solar:shield-user-bold-duotone",
      color: "bg-purple-500",
      onClick: () => navigate('/teams/roles')
    },
    {
      title: "System Settings",
      description: "Configure system-wide settings",
      icon: "solar:settings-bold-duotone",
      color: "bg-orange-500",
      onClick: () => navigate('/settings')
    }
  ];

  const systemAlerts = [
    {
      type: "info",
      title: "System Update Available",
      message: "A new system update is available for installation",
      time: "2 hours ago"
    },
    {
      type: "warning",
      title: "High Memory Usage",
      message: "System memory usage is at 85%",
      time: "4 hours ago"
    },
    {
      type: "success",
      title: "Backup Completed",
      message: "Daily backup completed successfully",
      time: "6 hours ago"
    }
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Icon icon="solar:refresh-bold-duotone" className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading SuperAdmin Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">SuperAdmin Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {staffInfo.firstName} {staffInfo.lastName}
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-right">
            <p className="text-sm font-medium">{staffInfo.email}</p>
            <Badge variant="default" className="bg-red-500">
              SuperAdmin
            </Badge>
          </div>
          <Button variant="outline" onClick={handleSignOut}>
            <Icon icon="solar:logout-bold-duotone" className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Staff</CardTitle>
            <Icon icon="solar:users-group-rounded-bold-duotone" className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalStaff}</div>
            <p className="text-xs text-muted-foreground">
              {stats.activeStaff} active members
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
            <Icon icon="solar:clock-circle-bold-duotone" className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingStaff}</div>
            <p className="text-xs text-muted-foreground">
              Awaiting approval
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Departments</CardTitle>
            <Icon icon="solar:buildings-bold-duotone" className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalDepartments}</div>
            <p className="text-xs text-muted-foreground">
              Active departments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Health</CardTitle>
            <Icon icon="solar:heart-bold-duotone" className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">{stats.systemHealth}</div>
            <p className="text-xs text-muted-foreground">
              All systems operational
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Quick Actions */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Icon icon="solar:rocket-bold-duotone" className="h-5 w-5" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {quickActions.map((action, index) => (
                <div
                  key={index}
                  className="flex items-center space-x-4 p-4 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                  onClick={action.onClick}
                >
                  <div className={`p-3 rounded-lg ${action.color} text-white`}>
                    <Icon icon={action.icon} className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">{action.title}</h3>
                    <p className="text-sm text-muted-foreground">{action.description}</p>
                  </div>
                  <Icon icon="solar:arrow-right-bold-duotone" className="h-4 w-4 text-muted-foreground" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* System Alerts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Icon icon="solar:bell-bing-bold-duotone" className="h-5 w-5" />
              System Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {systemAlerts.map((alert, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-3 border rounded-lg"
                >
                  <div
                    className={`w-2 h-2 rounded-full mt-2 ${
                      alert.type === "error"
                        ? "bg-red-500"
                        : alert.type === "warning"
                          ? "bg-yellow-500"
                          : alert.type === "success"
                            ? "bg-green-500"
                            : "bg-blue-500"
                    }`}
                  />
                  <div className="flex-1">
                    <h4 className="font-semibold text-sm">{alert.title}</h4>
                    <p className="text-sm text-muted-foreground">{alert.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">{alert.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Staff Members */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Icon icon="solar:users-group-rounded-bold-duotone" className="h-5 w-5" />
              Recent Staff Members
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentStaff.map((staff) => (
                <div key={staff.id} className="flex items-center space-x-4">
                  <Avatar>
                    <AvatarImage src={staff.profileImage || staff.avatar} />
                    <AvatarFallback>
                      {staff.firstName[0]}{staff.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h4 className="font-semibold">{staff.firstName} {staff.lastName}</h4>
                    <p className="text-sm text-muted-foreground">{staff.position}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant={staff.status === 'active' ? 'default' : 'secondary'}>
                      {staff.status}
                    </Badge>
                    <p className="text-xs text-muted-foreground mt-1">{staff.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* System Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Icon icon="solar:server-bold-duotone" className="h-5 w-5" />
              System Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Database Status</span>
                <Badge variant="default" className="bg-green-500">Connected</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">API Status</span>
                <Badge variant="default" className="bg-green-500">Online</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Last Backup</span>
                <span className="text-sm">2 hours ago</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Uptime</span>
                <span className="text-sm">99.9%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
