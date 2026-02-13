const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const API = {
  async getProjects() {
    const res = await fetch(`${API_URL}/api/projects`);
    return res.json();
  },
  
  async createProject(data: { name: string; description?: string }) {
    const res = await fetch(`${API_URL}/api/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },
  
  async getTemplates() {
    const res = await fetch(`${API_URL}/api/templates`);
    return res.json();
  },
  
  async createTemplate(data: {
    name: string;
    base_url: string;
    selectors: Record<string, string>;
    site_type?: string;
  }) {
    const res = await fetch(`${API_URL}/api/templates`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },
  
  async getJobs() {
    const res = await fetch(`${API_URL}/api/jobs`);
    return res.json();
  },
  
  async createJob(data: { url: string; template_id?: number; project_id?: number }) {
    const res = await fetch(`${API_URL}/api/jobs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },
  
  async runJob(jobId: number) {
    const res = await fetch(`${API_URL}/api/jobs/${jobId}/run`, { method: 'POST' });
    return res.json();
  },
  
  async getJobRecords(jobId: number) {
    const res = await fetch(`${API_URL}/api/jobs/${jobId}/records`);
    return res.json();
  },
  
  async getAnalytics() {
    const res = await fetch(`${API_URL}/api/analytics`);
    return res.json();
  },
  
  async deleteJob(jobId: number) {
    const res = await fetch(`${API_URL}/api/jobs/${jobId}`, { method: 'DELETE' });
    return res.json();
  },
};
