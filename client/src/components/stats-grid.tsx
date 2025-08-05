import { Card, CardContent } from "@/components/ui/card";
import { Play, CheckCircle, Clock, TrendingUp } from "lucide-react";

interface StatsGridProps {
  stats?: {
    activeJobs: number;
    completedToday: number;
    pendingJobs: number;
    efficiency: number;
  };
  isLoading: boolean;
}

export default function StatsGrid({ stats, isLoading }: StatsGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="shadow-lg">
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-20 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-16"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const statItems = [
    {
      label: "Active Jobs",
      value: stats?.activeJobs || 0,
      icon: Play,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
      borderColor: "border-l-blue-500",
    },
    {
      label: "Completed Today",
      value: stats?.completedToday || 0,
      icon: CheckCircle,
      color: "text-green-600",
      bgColor: "bg-green-100",
      borderColor: "border-l-green-500",
    },
    {
      label: "Pending Queue",
      value: stats?.pendingJobs || 0,
      icon: Clock,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
      borderColor: "border-l-orange-500",
    },
    {
      label: "Efficiency",
      value: `${stats?.efficiency || 0}%`,
      icon: TrendingUp,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
      borderColor: "border-l-purple-500",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      {statItems.map((item, index) => (
        <Card key={index} className={`shadow-lg border-l-4 ${item.borderColor}`}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">{item.label}</p>
                <p className="text-3xl font-bold text-gray-800">{item.value}</p>
              </div>
              <div className={`${item.bgColor} p-4 rounded-full`}>
                <item.icon className={`h-6 w-6 ${item.color}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
