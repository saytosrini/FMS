import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertJobSchema, insertJobLevelSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get dashboard stats
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Get all jobs
  app.get("/api/jobs", async (req, res) => {
    try {
      const { status } = req.query;
      let jobs;
      
      if (status && typeof status === "string") {
        jobs = await storage.getJobsByStatus(status);
      } else {
        jobs = await storage.getAllJobs();
      }
      
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch jobs" });
    }
  });



  // Get single job (moved before status route to avoid conflicts)
  app.get("/api/jobs/:id", async (req, res) => {
    try {
      // Check if this is a status query first
      if (req.params.id === "active" || req.params.id === "queued" || req.params.id === "completed") {
        const jobs = await storage.getJobsByStatus(req.params.id);
        return res.json(jobs);
      }
      
      const job = await storage.getJob(req.params.id);
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      res.json(job);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch job" });
    }
  });

  // Create new job
  app.post("/api/jobs", async (req, res) => {
    try {
      const jobData = insertJobSchema.parse(req.body);
      const job = await storage.createJob(jobData);
      res.status(201).json(job);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid job data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create job" });
    }
  });

  // Update job
  app.patch("/api/jobs/:id", async (req, res) => {
    try {
      const updates = req.body;
      const job = await storage.updateJob(req.params.id, updates);
      
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      
      res.json(job);
    } catch (error) {
      res.status(500).json({ message: "Failed to update job" });
    }
  });

  // Start job
  app.post("/api/jobs/:id/start", async (req, res) => {
    try {
      const { operatorName } = req.body;
      const job = await storage.getJob(req.params.id);
      
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }

      const updatedJob = await storage.updateJob(req.params.id, {
        status: "active",
        startTime: new Date(),
        operatorName: operatorName || "Unknown",
      });

      // Update machine status
      const machine = await storage.getMachine(job.machine);
      if (machine) {
        await storage.updateMachine(job.machine, {
          status: "in_use",
          currentJobId: job.id,
        });
      }

      res.json(updatedJob);
    } catch (error) {
      res.status(500).json({ message: "Failed to start job" });
    }
  });

  // Complete job level
  app.post("/api/jobs/:id/complete-level", async (req, res) => {
    try {
      const job = await storage.getJob(req.params.id);
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }

      const jobLevels = await storage.getJobLevels(job.id);
      const currentLevel = jobLevels.find(level => level.level === job.currentLevel);
      
      if (currentLevel) {
        await storage.updateJobLevel(currentLevel.id, {
          status: "completed",
          endTime: new Date(),
          duration: currentLevel.startTime ? 
            Math.floor((new Date().getTime() - new Date(currentLevel.startTime).getTime()) / 60000) : 0,
        });
      }

      let updatedJob;
      if (job.currentLevel >= job.totalLevels) {
        // Job is complete
        updatedJob = await storage.updateJob(req.params.id, {
          status: "completed",
          endTime: new Date(),
          actualDuration: job.startTime ? 
            Math.floor((new Date().getTime() - new Date(job.startTime).getTime()) / 60000) : 0,
        });

        // Free up the machine
        await storage.updateMachine(job.machine, {
          status: "available",
          currentJobId: null,
        });
      } else {
        // Move to next level
        const nextLevel = job.currentLevel + 1;
        updatedJob = await storage.updateJob(req.params.id, {
          currentLevel: nextLevel,
        });

        // Start next level
        const nextLevelRecord = jobLevels.find(level => level.level === nextLevel);
        if (nextLevelRecord) {
          await storage.updateJobLevel(nextLevelRecord.id, {
            status: "in_progress",
            startTime: new Date(),
          });
        }
      }

      res.json(updatedJob);
    } catch (error) {
      res.status(500).json({ message: "Failed to complete job level" });
    }
  });

  // Get job levels
  app.get("/api/jobs/:id/levels", async (req, res) => {
    try {
      const levels = await storage.getJobLevels(req.params.id);
      res.json(levels);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch job levels" });
    }
  });

  // Get all machines
  app.get("/api/machines", async (req, res) => {
    try {
      const machines = await storage.getAllMachines();
      res.json(machines);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch machines" });
    }
  });

  // Export jobs data
  app.get("/api/export/jobs", async (req, res) => {
    try {
      const { startDate, endDate, format = "csv" } = req.query;
      let jobs = await storage.getAllJobs();

      // Filter by date range if provided
      if (startDate || endDate) {
        jobs = jobs.filter(job => {
          const createdAt = job.createdAt ? new Date(job.createdAt) : new Date();
          if (startDate && createdAt < new Date(startDate as string)) return false;
          if (endDate && createdAt > new Date(endDate as string)) return false;
          return true;
        });
      }

      // Transform data for export
      const exportData = jobs.map(job => ({
        ID: job.id,
        Description: job.description,
        Machine: job.machine,
        Priority: job.priority,
        Status: job.status,
        "Current Level": job.currentLevel,
        "Total Levels": job.totalLevels,
        "Estimated Time (min)": job.estimatedTime,
        "Start Time": job.startTime ? new Date(job.startTime).toLocaleString() : "",
        "End Time": job.endTime ? new Date(job.endTime).toLocaleString() : "",
        "Actual Duration (min)": job.actualDuration || "",
        Operator: job.operatorName || "",
        Notes: job.notes || "",
        Created: job.createdAt ? new Date(job.createdAt).toLocaleString() : "",
      }));

      if (format === "json") {
        res.setHeader("Content-Type", "application/json");
        res.setHeader("Content-Disposition", `attachment; filename="jobs-export-${new Date().toISOString().split('T')[0]}.json"`);
        res.json(exportData);
      } else {
        // CSV format
        const headers = Object.keys(exportData[0] || {});
        const csvContent = [
          headers.join(","),
          ...exportData.map(row => 
            headers.map(header => {
              const value = row[header as keyof typeof row];
              return typeof value === "string" && value.includes(",") ? `"${value}"` : value;
            }).join(",")
          )
        ].join("\n");

        res.setHeader("Content-Type", "text/csv");
        res.setHeader("Content-Disposition", `attachment; filename="jobs-export-${new Date().toISOString().split('T')[0]}.csv"`);
        res.send(csvContent);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to export jobs data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
