import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Link } from "wouter";
import { 
  Play, 
  Clock, 
  CheckCircle, 
  TrendingUp, 
  Plus, 
  QrCode, 
  BarChart3,
  Factory,
  User,
  RefreshCw,
  Filter
} from "lucide-react";
import StatsGrid from "@/components/stats-grid";
import JobCard from "@/components/job-card";
import JobQueue from "@/components/job-queue";
import NewJobModal from "@/components/new-job-modal";
import BarcodeScannerModal from "@/components/barcode-scanner-modal";
import type { Job } from "@shared/schema";

export default function Dashboard() {
  const [showNewJobModal, setShowNewJobModal] = useState(false);
  const [showScannerModal, setShowScannerModal] = useState(false);

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/stats"],
  });

  const { data: activeJobs, isLoading: activeJobsLoading, refetch: refetchActiveJobs } = useQuery({
    queryKey: ["/api/jobs", "active"],
  });

  const { data: queuedJobs, isLoading: queuedJobsLoading, refetch: refetchQueuedJobs } = useQuery({
    queryKey: ["/api/jobs", "queued"],
  });

  const handleRefresh = () => {
    refetchActiveJobs();
    refetchQueuedJobs();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-md px-6 py-4 sticky top-0 z-40">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center space-x-4">
            <div className="bg-blue-600 text-white p-3 rounded-lg">
              <Factory className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Falcon Manufacturing</h1>
              <p className="text-gray-600 text-sm">Shop Floor Management System</p>
            </div>
          </div>
          <div className="flex items-center space-x-6">
            <div className="text-right">
              <p className="text-lg font-medium text-gray-800">Machine Operator</p>
              <p className="text-sm text-gray-600">Shop Floor</p>
            </div>
            <div className="bg-blue-600 text-white p-3 rounded-full">
              <User className="h-5 w-5" />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Stats Grid */}
        <StatsGrid stats={stats} isLoading={statsLoading} />

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Button 
            onClick={() => setShowNewJobModal(true)}
            className="h-32 large-touch-target touch-feedback bg-blue-600 hover:bg-blue-700 text-white shadow-lg"
          >
            <div className="flex flex-col items-center space-y-2">
              <Plus className="h-8 w-8" />
              <div className="text-center">
                <p className="text-xl font-semibold">Start New Job</p>
                <p className="text-sm opacity-90">Begin machining process</p>
              </div>
            </div>
          </Button>
          
          <Button 
            onClick={() => setShowScannerModal(true)}
            className="h-32 large-touch-target touch-feedback bg-orange-600 hover:bg-orange-700 text-white shadow-lg"
          >
            <div className="flex flex-col items-center space-y-2">
              <QrCode className="h-8 w-8" />
              <div className="text-center">
                <p className="text-xl font-semibold">Scan Job Code</p>
                <p className="text-sm opacity-90">Quick job identification</p>
              </div>
            </div>
          </Button>
          
          <Link href="/reports">
            <Button className="h-32 w-full large-touch-target touch-feedback bg-green-600 hover:bg-green-700 text-white shadow-lg">
              <div className="flex flex-col items-center space-y-2">
                <BarChart3 className="h-8 w-8" />
                <div className="text-center">
                  <p className="text-xl font-semibold">View Reports</p>
                  <p className="text-sm opacity-90">Export production data</p>
                </div>
              </div>
            </Button>
          </Link>
        </div>

        {/* Active Jobs */}
        <Card className="mb-8 shadow-lg">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-800">Active Jobs</h2>
              <div className="flex space-x-3">
                <Button 
                  variant="outline" 
                  onClick={handleRefresh}
                  className="large-touch-target"
                  disabled={activeJobsLoading}
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${activeJobsLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
                <Button variant="outline" className="large-touch-target">
                  <Filter className="h-4 w-4 mr-2" />
                  Filter
                </Button>
              </div>
            </div>
          </div>
          
          <div className="p-6">
            {activeJobsLoading ? (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
              </div>
            ) : !activeJobs || activeJobs.length === 0 ? (
              <div className="text-center py-12">
                <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-xl text-gray-600">No active jobs</p>
                <p className="text-gray-500">Start a new job to begin tracking</p>
              </div>
            ) : (
              <div className="space-y-4">
                {activeJobs.map((job: Job) => (
                  <JobCard key={job.id} job={job} onUpdate={refetchActiveJobs} />
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Job Queue */}
        <JobQueue 
          jobs={queuedJobs} 
          isLoading={queuedJobsLoading} 
          onUpdate={refetchQueuedJobs}
        />
      </div>

      {/* Modals */}
      <NewJobModal 
        open={showNewJobModal} 
        onOpenChange={setShowNewJobModal}
        onJobCreated={() => {
          refetchQueuedJobs();
          setShowNewJobModal(false);
        }}
      />
      
      <BarcodeScannerModal 
        open={showScannerModal} 
        onOpenChange={setShowScannerModal}
      />
    </div>
  );
}
