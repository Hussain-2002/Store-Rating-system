import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  color: "blue" | "green" | "orange";
}

export default function StatsCard({ title, value, icon: Icon, trend, color }: StatsCardProps) {
  const colorClasses = {
    blue: "bg-blue-600",
    green: "bg-green-600",
    orange: "bg-orange-600",
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className={`w-12 h-12 ${colorClasses[color]} rounded-lg flex items-center justify-center`}>
              <Icon className="text-white text-xl h-6 w-6" />
            </div>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-3xl font-bold text-gray-900">{value.toLocaleString()}</p>
          </div>
        </div>
        {trend && (
          <div className="mt-4">
            <div className={`flex items-center text-sm ${trend.isPositive ? "text-green-600" : "text-red-600"}`}>
              <span className="mr-1">
                {trend.isPositive ? "↗" : "↘"}
              </span>
              <span>{trend.value}</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
