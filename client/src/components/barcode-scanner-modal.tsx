import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Camera, X, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Job } from "@shared/schema";

interface BarcodeScannerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function BarcodeScannerModal({ open, onOpenChange }: BarcodeScannerModalProps) {
  const { toast } = useToast();
  const [scannedCode, setScannedCode] = useState("");
  const [searchedJob, setSearchedJob] = useState<Job | null>(null);

  const { data: job, isLoading } = useQuery({
    queryKey: ["/api/jobs", scannedCode],
    enabled: !!scannedCode && scannedCode.length > 0,
  });

  const handleProcessCode = () => {
    if (!scannedCode.trim()) {
      toast({
        title: "No Code Entered",
        description: "Please enter a job code to search.",
        variant: "destructive",
      });
      return;
    }

    if (job) {
      setSearchedJob(job);
      toast({
        title: "Job Found",
        description: `Job ${job.id} found successfully.`,
      });
    } else {
      toast({
        title: "Job Not Found", 
        description: `No job found with code: ${scannedCode}`,
        variant: "destructive",
      });
    }
  };

  const handleClose = () => {
    setScannedCode("");
    setSearchedJob(null);
    onOpenChange(false);
  };

  const formatDateTime = (dateString: string | null) => {
    if (!dateString) return "Not set";
    return new Date(dateString).toLocaleString();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl font-bold text-gray-800">Scan Job Code</DialogTitle>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={handleClose}
              className="h-6 w-6"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>
        
        <div className="space-y-6 p-2">
          {/* Camera Placeholder */}
          <Card className="bg-gray-100">
            <CardContent className="p-8 text-center">
              <Camera className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-lg text-gray-800 font-medium mb-2">Position camera over barcode</p>
              <p className="text-gray-600">Camera will automatically detect and scan codes</p>
              <p className="text-sm text-gray-500 mt-2">
                Note: Camera scanning requires browser permission and HTTPS
              </p>
            </CardContent>
          </Card>
          
          {/* Manual Entry */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="manualCode" className="text-lg font-medium text-gray-800">
                Or enter manually:
              </Label>
              <Input
                id="manualCode"
                value={scannedCode}
                onChange={(e) => setScannedCode(e.target.value)}
                placeholder="Enter job code"
                className="mt-2 large-touch-target text-lg"
                onKeyDown={(e) => e.key === "Enter" && handleProcessCode()}
              />
            </div>
            
            <Button 
              onClick={handleProcessCode}
              disabled={isLoading || !scannedCode.trim()}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white large-touch-target text-lg"
            >
              <Search className="h-5 w-5 mr-2" />
              {isLoading ? "Searching..." : "Search Job"}
            </Button>
          </div>

          {/* Job Details */}
          {searchedJob && (
            <Card className="border-l-4 border-l-blue-500">
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Job Details</h3>
                
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Job ID:</span>
                    <span className="font-medium text-gray-800">{searchedJob.id}</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Description:</span>
                    <span className="font-medium text-gray-800 text-right max-w-48 truncate">
                      {searchedJob.description}
                    </span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Machine:</span>
                    <span className="font-medium text-gray-800">{searchedJob.machine}</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status:</span>
                    <span className={`font-medium px-2 py-1 rounded text-sm ${
                      searchedJob.status === "active" ? "bg-blue-100 text-blue-800" :
                      searchedJob.status === "completed" ? "bg-green-100 text-green-800" :
                      "bg-gray-100 text-gray-800"
                    }`}>
                      {searchedJob.status.charAt(0).toUpperCase() + searchedJob.status.slice(1)}
                    </span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Priority:</span>
                    <span className={`font-medium ${
                      searchedJob.priority === "urgent" ? "text-red-600" :
                      searchedJob.priority === "high" ? "text-orange-600" :
                      searchedJob.priority === "normal" ? "text-green-600" :
                      "text-gray-600"
                    }`}>
                      {searchedJob.priority.charAt(0).toUpperCase() + searchedJob.priority.slice(1)}
                    </span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Created:</span>
                    <span className="font-medium text-gray-800 text-right text-sm">
                      {formatDateTime(searchedJob.createdAt)}
                    </span>
                  </div>
                </div>

                <Button 
                  onClick={handleClose}
                  className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white large-touch-target"
                >
                  View Job Details
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
