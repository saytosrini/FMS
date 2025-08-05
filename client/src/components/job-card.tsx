import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Settings, Play, CheckCircle2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Job, JobLevel } from "@shared/schema";

interface JobCardProps {
  job: Job;
  onUpdate: () => void;
}

export default function JobCard({ job, onUpdate }: JobCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: jobLevels } = useQuery({
    queryKey: ["/api/jobs", job.id, "levels"],
  });

  const startJobMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", `/api/jobs/${job.id}/start`, {
        operatorName: "Current Operator"
      });
    },
    onSuccess: () => {
      toast({
        title: "Job Started",
        description: `Job ${job.id} has been started successfully.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/jobs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      onUpdate();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to start job. Please try again.",
        variant: "destructive",
      });
    },
  });

  const completeLevelMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", `/api/jobs/${job.id}/complete-level`, {});
    },
    onSuccess: () => {
      const isComplete = job.currentLevel >= job.totalLevels;
      toast({
        title: isComplete ? "Job Completed" : "Level Completed",
        description: isComplete 
          ? `Job ${job.id} has been completed successfully.`
          : `Level ${job.currentLevel} completed. Moving to level ${job.currentLevel + 1}.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/jobs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      onUpdate();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to complete level. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getStatusColor = () => {
    switch (job.status) {
      case "active": return "bg-blue-600";
      case "completed": return "bg-green-600";
      default: return "bg-orange-600";
    }
  };

  const getStatusLabel = () => {
    switch (job.status) {
      case "active": return "In Progress";
      case "completed": return "Completed";
      default: return "Setup Required";
    }
  };

  const progressPercent = (job.currentLevel / job.totalLevels) * 100;

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const getCurrentDuration = () => {
    if (!job.startTime) return "0m";
    const now = new Date();
    const start = new Date(job.startTime);
    const diffMinutes = Math.floor((now.getTime() - start.getTime()) / 60000);
    return formatDuration(diffMinutes);
  };

  const levels = ["Roughing", "Semi-finishing", "Finishing", "Inspection"];

  return (
    <Card className="border-l-4 border-l-blue-500 shadow-lg">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <div className="bg-blue-600 text-white p-3 rounded-lg">
              <Settings className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-800">{job.id}</h3>
              <p className="text-gray-600">{job.description}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Badge className={`${getStatusColor()} text-white px-4 py-2 text-sm font-medium`}>
              {getStatusLabel()}
            </Badge>
            {job.status === "queued" ? (
              <Button 
                onClick={() => startJobMutation.mutate()}
                disabled={startJobMutation.isPending}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 text-lg large-touch-target touch-feedback"
              >
                <Play className="h-5 w-5 mr-2" />
                Start Job
              </Button>
            ) : job.status === "active" ? (
              <Button 
                onClick={() => completeLevelMutation.mutate()}
                disabled={completeLevelMutation.isPending}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 text-lg large-touch-target touch-feedback"
              >
                <CheckCircle2 className="h-5 w-5 mr-2" />
                Complete Level
              </Button>
            ) : null}
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4">
          <div>
            <p className="text-sm text-gray-600 mb-1">Machine</p>
            <p className="text-lg font-medium text-gray-800">{job.machine}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">
              {job.status === "active" ? "Duration" : job.status === "completed" ? "Completed" : "Estimated Time"}
            </p>
            <p className="text-lg font-medium text-gray-800">
              {job.status === "active" ? getCurrentDuration() : 
               job.status === "completed" && job.actualDuration ? formatDuration(job.actualDuration) :
               formatDuration(job.estimatedTime)}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Priority</p>
            <Badge variant={
              job.priority === "urgent" ? "destructive" :
              job.priority === "high" ? "secondary" :
              job.priority === "normal" ? "default" : "outline"
            }>
              {job.priority.charAt(0).toUpperCase() + job.priority.slice(1)}
            </Badge>
          </div>
        </div>
        
        {job.status !== "queued" && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-gray-600">Machining Progress</p>
              <p className="text-sm font-medium text-blue-600">
                Level {job.currentLevel} of {job.totalLevels}
              </p>
            </div>
            <Progress value={progressPercent} className="h-3 mb-2" />
            <div className="flex justify-between text-xs text-gray-600">
              {levels.map((level, index) => (
                <span key={level} className={
                  index + 1 <= job.currentLevel ? "text-blue-600 font-medium" : ""
                }>
                  {level}
                </span>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
