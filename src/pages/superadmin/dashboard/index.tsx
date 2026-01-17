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
import superadminDashboardService, { type SuperAdminDashboardStats } from "@/api/services/superadminDashboardService";
import {
	CostDonutChart,
	ComparisonBarChart,
	UsageAreaChart,
	HorizontalBarChart,
	GaugeChart,
	ProgressBarsChart,
} from "@/components/dashboard-charts";

export default function SuperAdminDashboard() {
  const navigate = useNavigate();
  const staffInfo = useStaffInfo();
  const signOut = useStaffSignOut();
  const [dashboardStats, setDashboardStats] = useState<SuperAdminDashboardStats | null>(null);
  const [recentStaff, setRecentStaff] = useState<StaffUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load dashboard data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      
      // Load comprehensive dashboard statistics from all control panels
      const stats = await superadminDashboardService.getDashboardStats();
      setDashboardStats(stats);

      // Load recent staff members
      const staffList = await staffService.getStaffList({ limit: 5 });
      setRecentStaff(staffList.data || []);

    } catch (error: any) {
      console.error('Error loading dashboard data:', error);
      toast.error(error.message || 'Failed to load dashboard data');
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

      {/* Statistics Cards - Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Staff</CardTitle>
            <Icon icon="solar:users-group-rounded-bold-duotone" className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardStats?.staff.total || 0}</div>
            <p className="text-xs text-muted-foreground">
              {dashboardStats?.staff.active || 0} active members
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
            <Icon icon="solar:folder-bold-duotone" className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardStats?.projects.total || 0}</div>
            <p className="text-xs text-muted-foreground">
              {dashboardStats?.projects.ongoing || 0} ongoing
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Budget</CardTitle>
            <Icon icon="solar:wallet-money-bold-duotone" className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${(dashboardStats?.finance.totalBudget || 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {dashboardStats?.summary.budgetUtilization || 0}% utilized
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Health</CardTitle>
            <Icon icon="solar:heart-bold-duotone" className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${
              dashboardStats?.summary.systemHealth === 'Excellent' ? 'text-green-500' :
              dashboardStats?.summary.systemHealth === 'Good' ? 'text-blue-500' :
              dashboardStats?.summary.systemHealth === 'Fair' ? 'text-yellow-500' : 'text-red-500'
            }`}>
              {dashboardStats?.summary.systemHealth || 'Good'}
            </div>
            <p className="text-xs text-muted-foreground">
              Score: {dashboardStats?.summary.systemHealthScore || 0}%
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Control Panel Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Items</CardTitle>
            <Icon icon="solar:clock-circle-bold-duotone" className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardStats?.summary.totalPendingItems || 0}</div>
            <p className="text-xs text-muted-foreground">
              Require attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <Icon icon="solar:chart-2-bold-duotone" className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${(dashboardStats?.finance.totalRevenue || 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Net: ${(dashboardStats?.finance.netIncome || 0).toLocaleString()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Risks</CardTitle>
            <Icon icon="solar:danger-triangle-bold-duotone" className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardStats?.risks.active || 0}</div>
            <p className="text-xs text-muted-foreground">
              {dashboardStats?.risks.critical || 0} critical
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Issues</CardTitle>
            <Icon icon="solar:bug-bold-duotone" className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardStats?.issues.open || 0}</div>
            <p className="text-xs text-muted-foreground">
              {dashboardStats?.issues.resolved || 0} resolved
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {/* Staff Status Breakdown */}
        <CostDonutChart
          title="Staff Status Breakdown"
          total={dashboardStats?.staff.total || 0}
          data={[
            {
              label: "Active",
              value: dashboardStats?.staff.active || 0,
              color: "#10b981",
            },
            {
              label: "Pending",
              value: dashboardStats?.staff.pending || 0,
              color: "#f59e0b",
            },
            {
              label: "Inactive",
              value: dashboardStats?.staff.inactive || 0,
              color: "#ef4444",
            },
          ]}
          currency=""
        />

        {/* Project Status */}
        <CostDonutChart
          title="Project Status"
          total={dashboardStats?.projects.total || 0}
          data={[
            {
              label: "Ongoing",
              value: dashboardStats?.projects.ongoing || 0,
              color: "#3b82f6",
            },
            {
              label: "Completed",
              value: dashboardStats?.projects.completed || 0,
              color: "#10b981",
            },
            {
              label: "Planning",
              value: dashboardStats?.projects.planning || 0,
              color: "#f59e0b",
            },
            {
              label: "On Hold",
              value: dashboardStats?.projects.onHold || 0,
              color: "#ef4444",
            },
          ]}
          currency=""
        />

        {/* Financial Overview */}
        <ComparisonBarChart
          title="Financial Overview"
          period1={{ label: "Budget", value: dashboardStats?.finance.totalBudget || 0 }}
          period2={{ label: "Spent", value: dashboardStats?.finance.totalSpent || 0 }}
          currency="$"
          showPercentage={false}
        />

        {/* System Metrics */}
        <HorizontalBarChart
          title="System Metrics"
          data={[
            { label: "Total Staff", value: dashboardStats?.staff.total || 0 },
            { label: "Departments", value: dashboardStats?.departments.total || 0 },
            { label: "Projects", value: dashboardStats?.projects.total || 0 },
            { label: "Tasks", value: dashboardStats?.tasks.total || 0 },
            { label: "Clients", value: dashboardStats?.clients.total || 0 },
          ]}
          unit="count"
          showTopNote={true}
          topNoteText="Top metrics make up {percentage}% of system"
          color="#3b82f6"
        />

        {/* Task Status */}
        <CostDonutChart
          title="Task Status"
          total={dashboardStats?.tasks.total || 0}
          data={[
            {
              label: "Completed",
              value: dashboardStats?.tasks.completed || 0,
              color: "#10b981",
            },
            {
              label: "In Progress",
              value: dashboardStats?.tasks.inProgress || 0,
              color: "#3b82f6",
            },
            {
              label: "Pending",
              value: dashboardStats?.tasks.pending || 0,
              color: "#f59e0b",
            },
          ]}
          currency=""
        />

        {/* System Health Gauge */}
        <GaugeChart
          title="System Health"
          value={dashboardStats?.summary.systemHealthScore || 0}
          maxValue={100}
          unit="%"
          color={
            (dashboardStats?.summary.systemHealthScore || 0) >= 80 ? "#10b981" :
            (dashboardStats?.summary.systemHealthScore || 0) >= 60 ? "#3b82f6" :
            (dashboardStats?.summary.systemHealthScore || 0) >= 40 ? "#f59e0b" : "#ef4444"
          }
        />

        {/* Budget Utilization */}
        <ProgressBarsChart
          title="Budget Utilization"
          sections={[
            {
              label: "Budget Used",
              current: dashboardStats?.finance.totalSpent || 0,
              target: dashboardStats?.finance.totalBudget || 0,
              unit: "$",
              showTarget: true,
            },
            {
              label: "Budget Remaining",
              current: dashboardStats?.finance.budgetRemaining || 0,
              target: dashboardStats?.finance.totalBudget || 0,
              unit: "$",
              showTarget: true,
            },
          ]}
        />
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

        {/* Pending Items Alert */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Icon icon="solar:bell-bing-bold-duotone" className="h-5 w-5" />
              Pending Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {dashboardStats?.summary.pendingItems.expenses ? (
                <div className="flex items-start gap-3 p-3 border rounded-lg">
                  <div className="w-2 h-2 rounded-full mt-2 bg-yellow-500" />
                  <div className="flex-1">
                    <h4 className="font-semibold text-sm">Pending Expenses</h4>
                    <p className="text-sm text-muted-foreground">
                      {dashboardStats.summary.pendingItems.expenses} expenses require approval
                    </p>
                  </div>
                </div>
              ) : null}
              {dashboardStats?.summary.pendingItems.leaveRequests ? (
                <div className="flex items-start gap-3 p-3 border rounded-lg">
                  <div className="w-2 h-2 rounded-full mt-2 bg-blue-500" />
                  <div className="flex-1">
                    <h4 className="font-semibold text-sm">Leave Requests</h4>
                    <p className="text-sm text-muted-foreground">
                      {dashboardStats.summary.pendingItems.leaveRequests} leave requests pending
                    </p>
                  </div>
                </div>
              ) : null}
              {dashboardStats?.summary.pendingItems.supportTickets ? (
                <div className="flex items-start gap-3 p-3 border rounded-lg">
                  <div className="w-2 h-2 rounded-full mt-2 bg-red-500" />
                  <div className="flex-1">
                    <h4 className="font-semibold text-sm">Support Tickets</h4>
                    <p className="text-sm text-muted-foreground">
                      {dashboardStats.summary.pendingItems.supportTickets} tickets open
                    </p>
                  </div>
                </div>
              ) : null}
              {dashboardStats?.summary.totalPendingItems === 0 ? (
                <div className="flex items-start gap-3 p-3 border rounded-lg">
                  <div className="w-2 h-2 rounded-full mt-2 bg-green-500" />
                  <div className="flex-1">
                    <h4 className="font-semibold text-sm">All Clear</h4>
                    <p className="text-sm text-muted-foreground">
                      No pending items requiring attention
                    </p>
                  </div>
                </div>
              ) : null}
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

        {/* Control Panel Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Icon icon="solar:server-bold-duotone" className="h-5 w-5" />
              Control Panel Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Projects</span>
                <span className="text-sm font-medium">{dashboardStats?.projects.total || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Tasks</span>
                <span className="text-sm font-medium">{dashboardStats?.tasks.total || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Vehicles</span>
                <span className="text-sm font-medium">{dashboardStats?.vehicles.total || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Teams</span>
                <span className="text-sm font-medium">{dashboardStats?.teams.total || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Clients</span>
                <span className="text-sm font-medium">{dashboardStats?.clients.total || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Documents</span>
                <span className="text-sm font-medium">{dashboardStats?.documents.total || 0}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
