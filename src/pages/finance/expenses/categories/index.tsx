import { useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Input } from "@/ui/input";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import expenseService, { type Expense } from "@/api/services/expenseService";
import { useCurrencyFormat } from "@/hooks/use-currency-format";
import { useCurrentUserDepartment } from "@/hooks/use-current-user-department";
import { toast } from "sonner";

type CategoryKey =
  | "Personnel"
  | "Transport & Fuel"
  | "Field Activities"
  | "Consultants"
  | "Materials"
  | "Equipment"
  | "Other";

interface CategoryStats {
  key: CategoryKey;
  label: string;
  color: string;
  amount: number;
  count: number;
}

const CATEGORY_META: Array<Pick<CategoryStats, "key" | "label" | "color">> = [
  { key: "Personnel", label: "Personnel", color: "blue" },
  { key: "Transport & Fuel", label: "Transport & Fuel", color: "green" },
  { key: "Field Activities", label: "Field Activities", color: "purple" },
  { key: "Consultants", label: "Consultants", color: "orange" },
  { key: "Materials", label: "Materials", color: "red" },
  { key: "Equipment", label: "Equipment", color: "indigo" },
  { key: "Other", label: "Other", color: "gray" },
];

export default function ExpenseCategoriesPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { formatCurrency } = useCurrencyFormat();
  const { departmentId, departmentName, hasDepartment } = useCurrentUserDepartment();

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    void loadExpenses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key, departmentId, departmentName]);

  const loadExpenses = async () => {
    try {
      setIsLoading(true);

      const params: any = { limit: 1000 };
      if (hasDepartment && departmentId) {
        params.departmentId = departmentId;
      } else if (hasDepartment && departmentName) {
        params.departmentName = departmentName;
      }

      const response = await expenseService.getExpenses(params);
      if (response.success && Array.isArray(response.data)) {
        setExpenses(response.data);
      } else {
        setExpenses([]);
      }
    } catch (error: any) {
      console.error("Error loading expense categories:", error);
      toast.error("Failed to load expense categories");
      setExpenses([]);
    } finally {
      setIsLoading(false);
    }
  };

  const categoryStats: CategoryStats[] = useMemo(() => {
    const base: Record<CategoryKey, CategoryStats> = CATEGORY_META.reduce(
      (acc, meta) => {
        acc[meta.key] = { ...meta, amount: 0, count: 0 };
        return acc;
      },
      {} as Record<CategoryKey, CategoryStats>,
    );

    expenses.forEach((exp) => {
      const key = (exp.category || "Other") as CategoryKey;
      if (!base[key]) return;
      base[key].amount += exp.amount || 0;
      base[key].count += 1;
    });

    return Object.values(base);
  }, [expenses]);

  const totalCategories = categoryStats.filter((c) => c.count > 0).length;
  const totalSpent = categoryStats.reduce((sum, c) => sum + c.amount, 0);
  const mostUsed = categoryStats.reduce(
    (prev, curr) => (curr.count > prev.count ? curr : prev),
    categoryStats[0] ?? { label: "", count: 0, amount: 0, key: "Other", color: "gray" },
  );

  const filteredCategories = categoryStats.filter((cat) => {
    if (!search.trim()) return true;
    const term = search.toLowerCase();
    return cat.label.toLowerCase().includes(term);
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Expense Categories</h1>
          <Text className="text-gray-600 mt-1">
            Summary of all expenses grouped by category
          </Text>
        </div>
        <div className="flex items-center gap-3">
          <Input
            placeholder="Search categories..."
            className="w-64"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Button
            variant="outline"
            onClick={() => navigate("/finance/expenses/add")}
          >
            <Icon icon="solar:receipt-add-bold-duotone" size={18} className="mr-2" />
            Add Expense
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Categories</CardTitle>
            <Icon icon="solar:folder-bold-duotone" size={20} className="text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCategories}</div>
            <Text variant="body2" className="text-muted-foreground">
              Active categories with expenses
            </Text>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Most Used</CardTitle>
            <Icon icon="solar:chart-bold-duotone" size={20} className="text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {mostUsed.label || "—"}
            </div>
            <Text variant="body2" className="text-muted-foreground">
              {mostUsed.count}{" "}
              {mostUsed.count === 1 ? "transaction" : "transactions"}
            </Text>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
            <Icon
              icon="solar:wallet-money-bold-duotone"
              size={20}
              className="text-red-600"
            />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(totalSpent || 0)}
            </div>
            <Text variant="body2" className="text-muted-foreground">
              Across all categories
            </Text>
          </CardContent>
        </Card>
      </div>

      {/* Categories Grid */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Icon icon="solar:receipt-bold-duotone" size={20} />
            Categories ({filteredCategories.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-10">
              <Icon
                icon="solar:loading-circle-bold-duotone"
                size={32}
                className="animate-spin text-primary"
              />
              <Text className="ml-3">Loading categories...</Text>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCategories.map((category) => {
                const avg = category.count
                  ? category.amount / category.count
                  : 0;

                return (
                  <Card
                    key={category.key}
                    className="hover:shadow-md transition-shadow"
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{category.label}</CardTitle>
                        <Badge
                          variant="outline"
                          className={`border-${category.color}-200 text-${category.color}-600`}
                        >
                          {category.count}{" "}
                          {category.count === 1 ? "item" : "items"}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <Text variant="body2" className="text-gray-600">
                            Total Amount:
                          </Text>
                          <Text className="font-semibold text-lg">
                            {formatCurrency(category.amount || 0)}
                          </Text>
                        </div>
                        <div className="flex justify-between items-center">
                          <Text variant="body2" className="text-gray-600">
                            Transactions:
                          </Text>
                          <Text className="font-semibold">{category.count}</Text>
                        </div>
                        <div className="flex justify-between items-center">
                          <Text variant="body2" className="text-gray-600">
                            Average:
                          </Text>
                          <Text className="font-semibold">
                            {formatCurrency(avg || 0)}
                          </Text>
                        </div>
                        <div className="flex gap-2 pt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1"
                            onClick={() =>
                              navigate(
                                `/finance/expenses?category=${encodeURIComponent(
                                  category.key,
                                )}`,
                              )
                            }
                          >
                            <Icon
                              icon="solar:eye-bold-duotone"
                              size={16}
                              className="mr-1"
                            />
                            View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1"
                            onClick={() =>
                              navigate(
                                `/finance/expenses/add?category=${encodeURIComponent(
                                  category.key,
                                )}`,
                              )
                            }
                          >
                            <Icon
                              icon="solar:pen-bold-duotone"
                              size={16}
                              className="mr-1"
                            />
                            Add in Category
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}