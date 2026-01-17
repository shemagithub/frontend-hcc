import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Progress } from "@/ui/progress";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { Input } from "@/ui/input";
import { toast } from "sonner";
import budgetService, { type Budget } from "@/api/services/budgetService";
import projectService from "@/api/services/projectService";
import { useCurrencyFormat } from "@/hooks/use-currency-format";

interface DepartmentSummary {
  name: string;
  budget: number;
  spent: number;
}

export default function BudgetDepartmentsPage() {
  const navigate = useNavigate();
  const { formatCurrency } = useCurrencyFormat();

  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    void loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [budgetResponse, projectResponse] = await Promise.all([
        budgetService.getBudgets(),
        projectService.getProjects({ limit: 1000 } as any),
      ]);

      setBudgets(budgetResponse?.data || []);
      setProjects(projectResponse?.data || []);
    } catch (error: any) {
      console.error("Error loading department budgets:", error);
      toast.error(error.message || "Failed to load department budgets");
      setBudgets([]);
      setProjects([]);
    } finally {
      setIsLoading(false);
    }
  };

  const departments: DepartmentSummary[] = useMemo(() => {
    const map = new Map<string, DepartmentSummary>();

    projects.forEach((p: any) => {
      const deptName = p.department || "Unassigned";
      if (!map.has(deptName)) {
        map.set(deptName, { name: deptName, budget: 0, spent: 0 });
      }
      const entry = map.get(deptName)!;
      entry.spent += p.spent || 0;
    });

    budgets.forEach((b) => {
      const project = projects.find(
        (p: any) => (p.id || p.dbId) === b.projectId,
      );
      const deptName = project?.department || "Unassigned";
      if (!map.has(deptName)) {
        map.set(deptName, { name: deptName, budget: 0, spent: 0 });
      }
      const entry = map.get(deptName)!;
      const amount = b.revisedBudget ?? b.approvedBudget;
      entry.budget += amount || 0;
    });

    return Array.from(map.values());
  }, [budgets, projects]);

  const filteredDepartments = departments.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase()),
  );

  const stats = useMemo(() => {
    const totalBudget = departments.reduce((sum, d) => sum + d.budget, 0);
    const totalSpent = departments.reduce((sum, d) => sum + d.spent, 0);
    const overBudget = departments.filter(
      (d) => d.budget > 0 && d.spent > d.budget,
    ).length;

    return {
      totalDepartments: departments.length,
      totalBudget,
      totalSpent,
      overBudget,
      utilizedPct: totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0,
    };
  }, [departments]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Department Budgets</h1>
          <Text className="text-gray-600 mt-1">
            Manage budgets by department, aggregated from project budgets
          </Text>
        </div>
        <div className="flex items-center gap-3">
          <Input
            placeholder="Search departments..."
            className="w-64"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Button
            onClick={() =>
              navigate("/finance/budget/projects")
            }
          >
            <Icon
              icon="solar:buildings-add-bold-duotone"
              size={18}
              className="mr-2"
            />
            Create Department Budget
          </Button>
        </div>
      </div>

      {/* Department Budget Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Departments</CardTitle>
            <Icon
              icon="solar:buildings-bold-duotone"
              size={20}
              className="text-blue-600"
            />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoading ? "..." : stats.totalDepartments}
            </div>
            <Text variant="body2" className="text-muted-foreground">
              Active departments with budgets
            </Text>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Budget</CardTitle>
            <Icon
              icon="solar:wallet-money-bold-duotone"
              size={20}
              className="text-green-600"
            />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {isLoading ? "..." : formatCurrency(stats.totalBudget)}
            </div>
            <Text variant="body2" className="text-green-600">Allocated</Text>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Spent</CardTitle>
            <Icon
              icon="solar:chart-bold-duotone"
              size={20}
              className="text-red-600"
            />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {isLoading ? "..." : formatCurrency(stats.totalSpent)}
            </div>
            <Text variant="body2" className="text-red-600">
              {stats.utilizedPct.toFixed(1)}% utilized
            </Text>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Over Budget</CardTitle>
            <Icon
              icon="solar:exclamation-circle-bold-duotone"
              size={20}
              className="text-orange-600"
            />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {isLoading ? "..." : stats.overBudget}
            </div>
            <Text variant="body2" className="text-orange-600">
              Department{stats.overBudget === 1 ? "" : "s"}
            </Text>
          </CardContent>
        </Card>
      </div>

      {/* Department Budgets List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Icon icon="solar:buildings-bold-duotone" size={20} />
            Department Budgets
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Icon
                icon="solar:loading-circle-bold-duotone"
                size={32}
                className="animate-spin text-primary"
              />
              <Text className="ml-3">Loading department budgets...</Text>
            </div>
          ) : filteredDepartments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8">
              <Text className="text-muted-foreground">No department budgets found</Text>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredDepartments.map((dept) => {
                const progress =
                  dept.budget > 0 ? (dept.spent / dept.budget) * 100 : 0;
                const isOverBudget = progress > 100;

                return (
                  <div
                    key={dept.name}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Icon
                          icon="solar:buildings-bold-duotone"
                          size={20}
                          className="text-blue-600"
                        />
                      </div>
                      <div>
                        <Text className="font-semibold">{dept.name}</Text>
                        <Text variant="body2" className="text-gray-500">
                          Budget: {formatCurrency(dept.budget)} • Spent:{" "}
                          {formatCurrency(dept.spent)}
                        </Text>
                        <div className="w-48 mt-2">
                          <Progress value={Math.min(progress, 100)} className="h-2" />
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <Text
                          className={`font-semibold ${
                            isOverBudget ? "text-red-600" : "text-green-600"
                          }`}
                        >
                          {formatCurrency(dept.budget - dept.spent)}
                        </Text>
                        <Text variant="body2" className="text-gray-500">
                          {isOverBudget ? "Over Budget" : "Remaining"}
                        </Text>
                      </div>
                      <Badge
                        variant={
                          isOverBudget
                            ? "destructive"
                            : progress > 80
                            ? "secondary"
                            : "default"
                        }
                      >
                        {progress.toFixed(1)}%
                      </Badge>
                      <Button
                        variant="outline"
                        size="sm"
                        title="View Department Projects"
                        onClick={() =>
                          navigate(
                            `/projects?department=${encodeURIComponent(dept.name)}`,
                          )
                        }
                      >
                        <Icon icon="solar:eye-bold-duotone" size={16} />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
