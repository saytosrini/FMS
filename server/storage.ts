import { type Job, type InsertJob, type JobLevel, type InsertJobLevel, type Machine, type InsertMachine } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Jobs
  getJob(id: string): Promise<Job | undefined>;
  getAllJobs(): Promise<Job[]>;
  getJobsByStatus(status: string): Promise<Job[]>;
  createJob(job: InsertJob): Promise<Job>;
  updateJob(id: string, updates: Partial<Job>): Promise<Job | undefined>;
  deleteJob(id: string): Promise<boolean>;

  // Job Levels
  getJobLevels(jobId: string): Promise<JobLevel[]>;
  createJobLevel(jobLevel: InsertJobLevel): Promise<JobLevel>;
  updateJobLevel(id: string, updates: Partial<JobLevel>): Promise<JobLevel | undefined>;

  // Machines
  getAllMachines(): Promise<Machine[]>;
  getMachine(id: string): Promise<Machine | undefined>;
  createMachine(machine: InsertMachine): Promise<Machine>;
  updateMachine(id: string, updates: Partial<Machine>): Promise<Machine | undefined>;

  // Stats
  getStats(): Promise<{
    activeJobs: number;
    completedToday: number;
    pendingJobs: number;
    efficiency: number;
  }>;
}

export class MemStorage implements IStorage {
  private jobs: Map<string, Job>;
  private jobLevels: Map<string, JobLevel>;
  private machines: Map<string, Machine>;

  constructor() {
    this.jobs = new Map();
    this.jobLevels = new Map();
    this.machines = new Map();
    this.initializeDefaultMachines();
    this.initializeDemoData();
  }

  private initializeDefaultMachines() {
    const defaultMachines: Machine[] = [
      { id: "CNC-01", name: "CNC-01", type: "CNC", status: "available", currentJobId: null },
      { id: "CNC-02", name: "CNC-02", type: "CNC", status: "available", currentJobId: null },
      { id: "MILL-01", name: "MILL-01", type: "MILL", status: "available", currentJobId: null },
      { id: "MILL-02", name: "MILL-02", type: "MILL", status: "available", currentJobId: null },
      { id: "LATHE-01", name: "LATHE-01", type: "LATHE", status: "available", currentJobId: null },
      { id: "DRILL-03", name: "DRILL-03", type: "DRILL", status: "available", currentJobId: null },
      { id: "ASSEMBLY-01", name: "ASSEMBLY-01", type: "ASSEMBLY", status: "available", currentJobId: null },
    ];

    defaultMachines.forEach(machine => {
      this.machines.set(machine.id, machine);
    });
  }

  private initializeDemoData() {
    // Create some sample jobs for demo purposes
    const demoJobs = [
      {
        id: "FAL-2024-001",
        description: "Hydraulic cylinder housing - Customer ABC Industries",
        machine: "CNC-01",
        priority: "high",
        status: "active",
        currentLevel: 2,
        totalLevels: 4,
        estimatedTime: 240,
        startTime: new Date(Date.now() - 2 * 60 * 60 * 1000), // Started 2 hours ago
        endTime: null,
        actualDuration: null,
        operatorName: "John Martinez",
        notes: "Premium customer - priority handling required",
        createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
      },
      {
        id: "FAL-2024-002", 
        description: "Pump manifold block - Standard order",
        machine: "MILL-01",
        priority: "normal",
        status: "queued",
        currentLevel: 1,
        totalLevels: 4,
        estimatedTime: 180,
        startTime: null,
        endTime: null,
        actualDuration: null,
        operatorName: null,
        notes: null,
        createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
      },
      {
        id: "FAL-2024-003",
        description: "Valve body assembly - Rush order",
        machine: "CNC-02", 
        priority: "urgent",
        status: "completed",
        currentLevel: 4,
        totalLevels: 4,
        estimatedTime: 300,
        startTime: new Date(Date.now() - 6 * 60 * 60 * 1000),
        endTime: new Date(Date.now() - 1 * 60 * 60 * 1000),
        actualDuration: 285,
        operatorName: "Sarah Chen",
        notes: "Completed ahead of schedule - excellent quality",
        createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
      }
    ];

    // Add demo jobs to storage
    demoJobs.forEach(jobData => {
      const job = jobData as Job;
      this.jobs.set(job.id, job);

      // Create job levels for each job
      const levels = [
        { level: 1, name: "Roughing" },
        { level: 2, name: "Semi-finishing" },
        { level: 3, name: "Finishing" },
        { level: 4, name: "Inspection" },
      ];

      levels.forEach(levelData => {
        const jobLevel: JobLevel = {
          id: randomUUID(),
          jobId: job.id,
          level: levelData.level,
          name: levelData.name,
          status: levelData.level < job.currentLevel ? "completed" : 
                  levelData.level === job.currentLevel ? "in_progress" : "pending",
          startTime: levelData.level < job.currentLevel ? 
            new Date(job.startTime!.getTime() + (levelData.level - 1) * 60 * 60 * 1000) : 
            levelData.level === job.currentLevel && job.status === "active" ?
            new Date(job.startTime!.getTime() + (levelData.level - 1) * 60 * 60 * 1000) : null,
          endTime: levelData.level < job.currentLevel ?
            new Date(job.startTime!.getTime() + levelData.level * 60 * 60 * 1000) : null,
          duration: levelData.level < job.currentLevel ? 60 : null,
          notes: null,
        };
        this.jobLevels.set(jobLevel.id, jobLevel);
      });
    });

    // Update machine statuses based on active jobs
    const activeJob = demoJobs.find(job => job.status === "active");
    if (activeJob) {
      const machine = this.machines.get(activeJob.machine);
      if (machine) {
        this.machines.set(activeJob.machine, {
          ...machine,
          status: "in_use",
          currentJobId: activeJob.id,
        });
      }
    }
  }

  async getJob(id: string): Promise<Job | undefined> {
    return this.jobs.get(id);
  }

  async getAllJobs(): Promise<Job[]> {
    return Array.from(this.jobs.values()).sort((a, b) => 
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }

  async getJobsByStatus(status: string): Promise<Job[]> {
    return Array.from(this.jobs.values())
      .filter(job => job.status === status)
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }

  async createJob(insertJob: InsertJob): Promise<Job> {
    const job: Job = {
      ...insertJob,
      status: insertJob.status || "queued",
      priority: insertJob.priority || "normal",
      currentLevel: insertJob.currentLevel || 1,
      totalLevels: insertJob.totalLevels || 4,
      operatorName: insertJob.operatorName || null,
      notes: insertJob.notes || null,
      createdAt: new Date(),
      startTime: null,
      endTime: null,
      actualDuration: null,
    };
    
    this.jobs.set(job.id, job);

    // Create default job levels
    const levels = [
      { level: 1, name: "Roughing" },
      { level: 2, name: "Semi-finishing" },
      { level: 3, name: "Finishing" },
      { level: 4, name: "Inspection" },
    ];

    for (const levelData of levels) {
      const jobLevel: JobLevel = {
        id: randomUUID(),
        jobId: job.id,
        level: levelData.level,
        name: levelData.name,
        status: "pending",
        startTime: null,
        endTime: null,
        duration: null,
        notes: null,
      };
      this.jobLevels.set(jobLevel.id, jobLevel);
    }

    return job;
  }

  async updateJob(id: string, updates: Partial<Job>): Promise<Job | undefined> {
    const job = this.jobs.get(id);
    if (!job) return undefined;

    const updatedJob = { ...job, ...updates };
    this.jobs.set(id, updatedJob);
    return updatedJob;
  }

  async deleteJob(id: string): Promise<boolean> {
    const deleted = this.jobs.delete(id);
    
    // Also delete associated job levels
    Array.from(this.jobLevels.values())
      .filter(level => level.jobId === id)
      .forEach(level => this.jobLevels.delete(level.id));

    return deleted;
  }

  async getJobLevels(jobId: string): Promise<JobLevel[]> {
    return Array.from(this.jobLevels.values())
      .filter(level => level.jobId === jobId)
      .sort((a, b) => a.level - b.level);
  }

  async createJobLevel(insertJobLevel: InsertJobLevel): Promise<JobLevel> {
    const jobLevel: JobLevel = {
      ...insertJobLevel,
      id: randomUUID(),
      status: insertJobLevel.status || "pending",
      notes: insertJobLevel.notes || null,
      startTime: null,
      endTime: null,
      duration: null,
    };
    
    this.jobLevels.set(jobLevel.id, jobLevel);
    return jobLevel;
  }

  async updateJobLevel(id: string, updates: Partial<JobLevel>): Promise<JobLevel | undefined> {
    const jobLevel = this.jobLevels.get(id);
    if (!jobLevel) return undefined;

    const updatedJobLevel = { ...jobLevel, ...updates };
    this.jobLevels.set(id, updatedJobLevel);
    return updatedJobLevel;
  }

  async getAllMachines(): Promise<Machine[]> {
    return Array.from(this.machines.values()).sort((a, b) => a.id.localeCompare(b.id));
  }

  async getMachine(id: string): Promise<Machine | undefined> {
    return this.machines.get(id);
  }

  async createMachine(insertMachine: InsertMachine): Promise<Machine> {
    const machine: Machine = {
      ...insertMachine,
      status: insertMachine.status || "available",
      currentJobId: insertMachine.currentJobId || null,
    };
    this.machines.set(machine.id, machine);
    return machine;
  }

  async updateMachine(id: string, updates: Partial<Machine>): Promise<Machine | undefined> {
    const machine = this.machines.get(id);
    if (!machine) return undefined;

    const updatedMachine = { ...machine, ...updates };
    this.machines.set(id, updatedMachine);
    return updatedMachine;
  }

  async getStats(): Promise<{
    activeJobs: number;
    completedToday: number;
    pendingJobs: number;
    efficiency: number;
  }> {
    const allJobs = Array.from(this.jobs.values());
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const activeJobs = allJobs.filter(job => job.status === "active").length;
    const pendingJobs = allJobs.filter(job => job.status === "queued").length;
    const completedToday = allJobs.filter(job => 
      job.status === "completed" && 
      job.endTime && 
      new Date(job.endTime) >= today
    ).length;

    // Simple efficiency calculation
    const completedJobs = allJobs.filter(job => job.status === "completed");
    const totalJobs = allJobs.length;
    const efficiency = totalJobs > 0 ? Math.round((completedJobs.length / totalJobs) * 100) : 0;

    return {
      activeJobs,
      completedToday,
      pendingJobs,
      efficiency,
    };
  }
}

export const storage = new MemStorage();
