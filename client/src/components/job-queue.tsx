import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Clock, ArrowRight } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Job } from "@shared/schema";

interface JobQueueProps {
  jobs?: Job[];
  isLoading: boolean;
  onUpdate: () => void;
}

export default function JobQueue({ jobs, isLoading, onUpdate }: JobQueueProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const moveToActiveMutation = useMutation({
    mutationFn: async (jobId: string) => {
      return apiRequest("PATCH", `/api/jobs/${jobId}`, { status: "active" });
    },
    onSuccess: () => {
      toast({
        title: "Job Moved",
        description: "Job has been moved to active queue.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/jobs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      onUpdate();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to move job. Please try again.",
        variant: "destructive",
      });
    },
  });

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "text-red-600";
      case "high": return "text-orange-600";
      case "normal": return "text-green-600";
      case "low": return "text-gray-600";
      default: return "text-gray-600";
    }
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-gray-800">Job Queue</CardTitle>
        <p className="text-gray-600">Upcoming jobs awaiting processing</p>
      </CardHeader>
      
      <CardContent className="p-6">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <div className="animate-pulse">
                  <div className="h-6 bg-gray-200 rounded w-24 mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded w-full mb-4"></div>
                  <div className="space-y-2 mb-4">
                    <div className="h-3 bg-gray-200 rounded"></div>
                    <div className="h-3 bg-gray-200 rounded"></div>
                    <div className="h-3 bg-gray-200 rounded"></div>
                  </div>
                  <div className="h-12 bg-gray-200 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : !jobs || jobs.length === 0 ? (
          <div className="text-center py-12">
            <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-xl text-gray-600">No jobs in queue</p>
            <p className="text-gray-500">Create new jobs to populate the queue</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((job) => (
              <Card 
                key={job.id} 
                className="border border-gray-200 hover:border-blue-500 transition-colors cursor-pointer shadow-md"
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">{job.id}</h3>
                    <Badge variant="secondary" className="text-sm">
                      Queued
                    </Badge>
                  </div>
                  
                  <p className="text-gray-600 mb-4 line-clamp-2">{job.description}</p>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Machine:</span>
                      <span className="text-sm font-medium text-gray-800">{job.machine}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Est. Time:</span>
                      <span className="text-sm font-medium text-gray-800">
                        {formatDuration(job.estimatedTime)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Priority:</span>
                      <span className={`text-sm font-medium ${getPriorityColor(job.priority)}`}>
                        {job.priority.charAt(0).toUpperCase() + job.priority.slice(1)}
                      </span>
                    </div>
                  </div>
                  
                  <Button 
                    onClick={() => moveToActiveMutation.mutate(job.id)}
                    disabled={moveToActiveMutation.isPending}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white large-touch-target touch-feedback"
                  >
                    <ArrowRight className="h-4 w-4 mr-2" />
                    Move to Active
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
