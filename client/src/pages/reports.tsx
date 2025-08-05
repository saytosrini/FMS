import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Link } from "wouter";
import { 
  ArrowLeft, 
  Download, 
  FileText, 
  FileSpreadsheet,
  Calendar,
  Factory,
  TrendingUp,
  Clock,
  CheckCircle
} from "lucide-react";
import type { Job } from "@shared/schema";

export default function Reports() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isExporting, setIsExporting] = useState(false);

  const { data: allJobs, isLoading } = useQuery({
    queryKey: ["/api/jobs"],
  });

  const { data: stats } = useQuery({
    queryKey: ["/api/stats"],
  });

  const handleExport = async (format: "csv" | "json") => {
    setIsExporting(true);
    try {
      const params = new URLSearchParams();
      if (startDate) params.append("startDate", startDate);
      if (endDate) params.append("endDate", endDate);
      params.append("format", format);

      const response = await fetch(`/api/export/jobs?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error("Export failed");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      
      const filename = response.headers.get("Content-Disposition")?.match(/filename="(.+)"/)?.[1] || 
                      `jobs-export-${new Date().toISOString().split('T')[0]}.${format}`;
      
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export error:", error);
    } finally {
      setIsExporting(false);
    }
  };

  const filteredJobs = allJobs ? allJobs.filter((job: Job) => {
    if (!startDate && !endDate) return true;
    
    const createdAt = job.createdAt ? new Date(job.createdAt) : new Date();
    if (startDate && createdAt < new Date(startDate)) return false;
    if (endDate && createdAt > new Date(endDate)) return false;
    return true;
  }) : [];

  const completedJobs = filteredJobs.filter((job: Job) => job.status === "completed");
  const averageCompletionTime = completedJobs.length > 0 
    ? Math.round(completedJobs.reduce((sum, job) => sum + (job.actualDuration || 0), 0) / completedJobs.length)
    : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-md px-6 py-4 sticky top-0 z-40">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center space-x-4">
            <Link href="/">
              <Button variant="outline" size="lg" className="large-touch-target">
                <ArrowLeft className="h-5 w-5 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Production Reports</h1>
              <p className="text-gray-600 text-sm">Export and analyze shop floor data</p>
            </div>
          </div>
          <div className="bg-blue-600 text-white p-3 rounded-lg">
            <FileText className="h-6 w-6" />
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-medium">Total Jobs</p>
                  <p className="text-3xl font-bold text-gray-800">{filteredJobs.length}</p>
                </div>
                <Factory className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-medium">Completed</p>
                  <p className="text-3xl font-bold text-gray-800">{completedJobs.length}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-medium">Avg. Time</p>
                  <p className="text-3xl font-bold text-gray-800">{averageCompletionTime}m</p>
                </div>
                <Clock className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-medium">Efficiency</p>
                  <p className="text-3xl font-bold text-gray-800">{stats?.efficiency || 0}%</p>
                </div>
                <TrendingUp className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Export Controls */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl">Export Data</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Date Range Filter */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800">Date Range</h3>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="startDate" className="text-base">Start Date</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="mt-2 large-touch-target"
                    />
                  </div>
                  <div>
                    <Label htmlFor="endDate" className="text-base">End Date</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="mt-2 large-touch-target"
                    />
                  </div>
                </div>
              </div>

              {/* Export Options */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800">Export Options</h3>
                <div className="space-y-4">
                  <Button
                    onClick={() => handleExport("csv")}
                    disabled={isExporting}
                    className="w-full large-touch-target bg-green-600 hover:bg-green-700 text-white"
                  >
                    <FileSpreadsheet className="h-5 w-5 mr-2" />
                    Export as CSV
                  </Button>
                  
                  <Button
                    onClick={() => handleExport("json")}
                    disabled={isExporting}
                    variant="outline"
                    className="w-full large-touch-target"
                  >
                    <FileText className="h-5 w-5 mr-2" />
                    Export as JSON
                  </Button>
                </div>
                
                {isExporting && (
                  <p className="text-sm text-gray-600 flex items-center">
                    <Download className="h-4 w-4 mr-2 animate-pulse" />
                    Preparing export...
                  </p>
                )}
              </div>
            </div>

            <Separator className="my-8" />

            {/* Data Preview */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Data Preview ({filteredJobs.length} jobs)
              </h3>
              
              {isLoading ? (
                <div className="text-center py-8">
                  <p className="text-gray-600">Loading jobs data...</p>
                </div>
              ) : filteredJobs.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-xl text-gray-600">No jobs found</p>
                  <p className="text-gray-500">Adjust your date range or create some jobs</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-3 font-medium">Job ID</th>
                        <th className="text-left p-3 font-medium">Description</th>
                        <th className="text-left p-3 font-medium">Machine</th>
                        <th className="text-left p-3 font-medium">Status</th>
                        <th className="text-left p-3 font-medium">Created</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredJobs.slice(0, 10).map((job: Job) => (
                        <tr key={job.id} className="border-b hover:bg-gray-50">
                          <td className="p-3 font-mono text-xs">{job.id}</td>
                          <td className="p-3">{job.description}</td>
                          <td className="p-3">{job.machine}</td>
                          <td className="p-3">
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              job.status === "completed" ? "bg-green-100 text-green-800" :
                              job.status === "active" ? "bg-blue-100 text-blue-800" :
                              "bg-gray-100 text-gray-800"
                            }`}>
                              {job.status}
                            </span>
                          </td>
                          <td className="p-3 text-xs">
                            {job.createdAt ? new Date(job.createdAt).toLocaleDateString() : "N/A"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  
                  {filteredJobs.length > 10 && (
                    <p className="text-center p-4 text-gray-600">
                      And {filteredJobs.length - 10} more jobs...
                    </p>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
