import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Machine } from "@shared/schema";

interface NewJobModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onJobCreated: () => void;
}

export default function NewJobModal({ open, onOpenChange, onJobCreated }: NewJobModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    id: "",
    description: "",
    machine: "",
    priority: "normal",
    estimatedTime: "",
  });

  const { data: machines } = useQuery({
    queryKey: ["/api/machines"],
    enabled: open,
  });

  const createJobMutation = useMutation({
    mutationFn: async (jobData: any) => {
      return apiRequest("POST", "/api/jobs", {
        ...jobData,
        estimatedTime: parseInt(jobData.estimatedTime),
        status: "queued",
        currentLevel: 1,
        totalLevels: 4,
      });
    },
    onSuccess: () => {
      toast({
        title: "Job Created",
        description: `Job ${formData.id} has been created successfully.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/jobs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      onJobCreated();
      resetForm();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create job. Please try again.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      id: "",
      description: "",
      machine: "",
      priority: "normal",
      estimatedTime: "",
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.id || !formData.description || !formData.machine || !formData.estimatedTime) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    createJobMutation.mutate(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-screen overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl font-bold text-gray-800">Start New Job</DialogTitle>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => onOpenChange(false)}
              className="h-6 w-6"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 p-2">
          <div>
            <Label htmlFor="jobId" className="text-lg font-medium text-gray-800">
              Job ID *
            </Label>
            <Input
              id="jobId"
              value={formData.id}
              onChange={(e) => setFormData({ ...formData, id: e.target.value })}
              placeholder="Enter job ID or scan barcode"
              className="mt-2 large-touch-target text-lg"
              required
            />
          </div>
          
          <div>
            <Label htmlFor="description" className="text-lg font-medium text-gray-800">
              Job Description *
            </Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Enter job description"
              className="mt-2 large-touch-target text-lg"
              rows={3}
              required
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="machine" className="text-lg font-medium text-gray-800">
                Machine *
              </Label>
              <Select 
                value={formData.machine} 
                onValueChange={(value) => setFormData({ ...formData, machine: value })}
              >
                <SelectTrigger className="mt-2 large-touch-target text-lg">
                  <SelectValue placeholder="Select Machine" />
                </SelectTrigger>
                <SelectContent>
                  {machines?.map((machine: Machine) => (
                    <SelectItem key={machine.id} value={machine.id}>
                      {machine.name} ({machine.type})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="priority" className="text-lg font-medium text-gray-800">
                Priority
              </Label>
              <Select 
                value={formData.priority} 
                onValueChange={(value) => setFormData({ ...formData, priority: value })}
              >
                <SelectTrigger className="mt-2 large-touch-target text-lg">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div>
            <Label htmlFor="estimatedTime" className="text-lg font-medium text-gray-800">
              Estimated Time (minutes) *
            </Label>
            <Input
              id="estimatedTime"
              type="number"
              value={formData.estimatedTime}
              onChange={(e) => setFormData({ ...formData, estimatedTime: e.target.value })}
              placeholder="Enter estimated time"
              className="mt-2 large-touch-target text-lg"
              min="1"
              required
            />
          </div>
          
          <div className="flex space-x-4 pt-4">
            <Button 
              type="button" 
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 large-touch-target text-lg"
            >
              Cancel
            </Button>
            <Button 
              type="submit"
              disabled={createJobMutation.isPending}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white large-touch-target text-lg"
            >
              {createJobMutation.isPending ? "Creating..." : "Create Job"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
