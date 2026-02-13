"use client";

import { useState, useEffect } from "react";
import { API } from "@/lib/api";
import { Analytics, ScrapeJob, Record as ScrapeRecord, Template } from "@/types";
import {
  PieChart, Pie, Cell, ResponsiveContainer
} from "recharts";
import {
  Activity, Database, FileText, Plus, Play, Trash2,
  LayoutTemplate, RefreshCw, X, Download, Edit2, StopCircle
} from "lucide-react";

const COLORS = ["#10b981", "#ef4444", "#f59e0b", "#6366f1", "#8b5cf6"];

const statusColors: Record<string, string> = {
  pending: "bg-gray-100 text-gray-700",
  running: "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-700",
  failed: "bg-red-100 text-red-700",
  cancelled: "bg-yellow-100 text-yellow-700",
};

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [jobs, setJobs] = useState<ScrapeJob[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [records, setRecords] = useState<ScrapeRecord[]>([]);
  const [selectedJob, setSelectedJob] = useState<ScrapeJob | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Job form state
  const [showNewJob, setShowNewJob] = useState(false);
  const [editingJob, setEditingJob] = useState<ScrapeJob | null>(null);
  const [jobName, setJobName] = useState("");
  const [jobUrl, setJobUrl] = useState("");
  const [jobTemplateId, setJobTemplateId] = useState<number | undefined>(undefined);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

  // Template form state
  const [showNewTemplate, setShowNewTemplate] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [confirmDeleteTemplate, setConfirmDeleteTemplate] = useState<number | null>(null);
  const [newTemplate, setNewTemplate] = useState({
    name: "",
    base_url: "",
    site_type: "generic",
    scraping_method: "cloudscraper",
    selectors: "{\n  \"_container\": \".product-item\",\n  \"name\": \".product-title\",\n  \"price\": \".price\"\n}",
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setError(null);
      const [analyticsData, jobsData, templatesData] = await Promise.all([
        API.getAnalytics(),
        API.getJobs(),
        API.getTemplates(),
      ]);
      setAnalytics(analyticsData);
      setJobs(jobsData);
      setTemplates(templatesData);
    } catch (err) {
      console.error("Failed to load data:", err);
      setError("Failed to load data. Make sure the backend is running.");
    }
  }

  // Job functions
  async function createJob() {
    if (!jobUrl) return;
    setLoading(true);
    setError(null);
    try {
      await API.createJob({ name: jobName || undefined, url: jobUrl, template_id: jobTemplateId });
      resetJobForm();
      await loadData();
    } catch (err: any) {
      setError(err.message || "Failed to create job");
    }
    setLoading(false);
  }

  async function updateJob() {
    if (!editingJob || !jobUrl) return;
    setLoading(true);
    setError(null);
    try {
      await API.updateJob(editingJob.id, { name: jobName || undefined, url: jobUrl, template_id: jobTemplateId });
      resetJobForm();
      await loadData();
    } catch (err: any) {
      setError(err.message || "Failed to update job");
    }
    setLoading(false);
  }

  async function deleteJob(jobId: number) {
    setLoading(true);
    setError(null);
    try {
      await API.deleteJob(jobId);
      setConfirmDelete(null);
      if (selectedJob?.id === jobId) {
        setSelectedJob(null);
        setRecords([]);
      }
      await loadData();
    } catch (err: any) {
      setError(err.message || "Failed to delete job");
    }
    setLoading(false);
  }

  async function runJob(jobId: number) {
    setLoading(true);
    setError(null);
    try {
      await API.runJob(jobId);
      await loadData();
    } catch (err: any) {
      setError(err.message || "Failed to run job");
    }
    setLoading(false);
  }

  async function retryJob(jobId: number) {
    setLoading(true);
    setError(null);
    try {
      await API.retryJob(jobId);
      await loadData();
    } catch (err: any) {
      setError(err.message || "Failed to retry job");
    }
    setLoading(false);
  }

  async function cancelJob(jobId: number) {
    setLoading(true);
    setError(null);
    try {
      await API.cancelJob(jobId);
      await loadData();
    } catch (err: any) {
      setError(err.message || "Failed to cancel job");
    }
    setLoading(false);
  }

  async function exportCsv(jobId: number) {
    try {
      const result = await API.exportCsv(jobId);
      const blob = new Blob([result.csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = result.filename;
      a.click();
    } catch (err: any) {
      setError(err.message || "Failed to export CSV");
    }
  }

  async function exportJson(jobId: number) {
    try {
      const result = await API.exportJson(jobId);
      const blob = new Blob([JSON.stringify(result.records, null, 2)], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `job_${jobId}_export.json`;
      a.click();
    } catch (err: any) {
      setError(err.message || "Failed to export JSON");
    }
  }

  async function loadRecords(jobId: number) {
    const job = jobs.find(j => j.id === jobId);
    setSelectedJob(job || null);
    const data = await API.getJobRecords(jobId);
    setRecords(data);
  }

  function resetJobForm() {
    setShowNewJob(false);
    setEditingJob(null);
    setJobName("");
    setJobUrl("");
    setJobTemplateId(undefined);
  }

  function openEditJob(job: ScrapeJob) {
    setEditingJob(job);
    setJobName(job.name || "");
    setJobUrl(job.url);
    setJobTemplateId(job.template_id || undefined);
    setShowNewJob(true);
  }

  // Template functions
  function resetTemplateForm() {
    setNewTemplate({ name: "", base_url: "", site_type: "generic", scraping_method: "cloudscraper", selectors: "{}" });
    setEditingTemplate(null);
    setShowNewTemplate(false);
  }

  function openEditTemplate(template: Template) {
    setEditingTemplate(template);
    setNewTemplate({
      name: template.name,
      base_url: template.base_url,
      site_type: template.site_type || "generic",
      scraping_method: template.scraping_method || "cloudscraper",
      selectors: JSON.stringify(template.selectors, null, 2),
    });
    setShowNewTemplate(true);
  }

  async function createTemplate() {
    if (!newTemplate.name || !newTemplate.base_url) return;
    setLoading(true);
    setError(null);
    try {
      const templateData = {
        name: newTemplate.name,
        base_url: newTemplate.base_url,
        site_type: newTemplate.site_type,
        scraping_method: newTemplate.scraping_method,
        selectors: JSON.parse(newTemplate.selectors),
      };

      if (editingTemplate) {
        await API.updateTemplate(editingTemplate.id, templateData);
      } else {
        await API.createTemplate(templateData);
      }

      resetTemplateForm();
      await loadData();
    } catch (err: any) {
      setError(err.message || "Failed to save template. Check JSON format.");
    }
    setLoading(false);
  }

  async function deleteTemplate(templateId: number) {
    setLoading(true);
    setError(null);
    try {
      await API.deleteTemplate(templateId);
      setConfirmDeleteTemplate(null);
      await loadData();
    } catch (err: any) {
      setError(err.message || "Failed to delete template");
    }
    setLoading(false);
  }

  const pieData = analytics ? [
    { name: "Completed", value: analytics.completed_jobs },
    { name: "Failed", value: analytics.failed_jobs },
    { name: "Pending", value: analytics.total_jobs - analytics.completed_jobs - analytics.failed_jobs },
  ] : [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <nav className="bg-white border-b px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Database className="w-6 h-6" />
            Web Scraper Platform
          </h1>
          <div className="flex gap-2">
            <button onClick={() => setActiveTab("dashboard")} className={`px-4 py-2 rounded-lg flex items-center gap-2 ${activeTab === "dashboard" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}>
              <Activity className="w-4 h-4" /> Dashboard
            </button>
            <button onClick={() => setActiveTab("jobs")} className={`px-4 py-2 rounded-lg flex items-center gap-2 ${activeTab === "jobs" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}>
              <FileText className="w-4 h-4" /> Jobs
            </button>
            <button onClick={() => setActiveTab("templates")} className={`px-4 py-2 rounded-lg flex items-center gap-2 ${activeTab === "templates" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}>
              <LayoutTemplate className="w-4 h-4" /> Templates
            </button>
            <button onClick={loadData} className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg" title="Refresh">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      {/* Error banner */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)}><X className="w-4 h-4" /></button>
        </div>
      )}

      <main className="max-w-7xl mx-auto p-6">
        {/* Dashboard Tab */}
        {activeTab === "dashboard" && analytics && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white p-6 rounded-xl shadow-sm border">
                <div className="flex items-center justify-between">
                  <div><p className="text-gray-500 text-sm">Total Jobs</p><p className="text-2xl font-bold">{analytics.total_jobs}</p></div>
                  <Activity className="w-8 h-8 text-blue-500" />
                </div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border">
                <div className="flex items-center justify-between">
                  <div><p className="text-gray-500 text-sm">Completed</p><p className="text-2xl font-bold text-green-600">{analytics.completed_jobs}</p></div>
                  <FileText className="w-8 h-8 text-green-500" />
                </div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border">
                <div className="flex items-center justify-between">
                  <div><p className="text-gray-500 text-sm">Failed</p><p className="text-2xl font-bold text-red-600">{analytics.failed_jobs}</p></div>
                  <Trash2 className="w-8 h-8 text-red-500" />
                </div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border">
                <div className="flex items-center justify-between">
                  <div><p className="text-gray-500 text-sm">Total Records</p><p className="text-2xl font-bold">{analytics.total_records}</p></div>
                  <Database className="w-8 h-8 text-purple-500" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border">
                <h3 className="text-lg font-semibold mb-4">Job Status Distribution</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                      {pieData.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border">
                <h3 className="text-lg font-semibold mb-4">Recent Jobs</h3>
                <div className="space-y-3">
                  {analytics.recent_jobs.map((job) => (
                    <div key={job.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="truncate flex-1">
                        <p className="text-sm font-medium truncate">{job.url}</p>
                        <p className="text-xs text-gray-500">{new Date(job.created_at).toLocaleDateString()}</p>
                      </div>
                      <span className={`px-2 py-1 text-xs rounded-full ${statusColors[job.status] || "bg-gray-100 text-gray-700"}`}>{job.status}</span>
                    </div>
                  ))}
                  {analytics.recent_jobs.length === 0 && <p className="text-gray-500 text-center py-4">No jobs yet</p>}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Jobs Tab */}
        {activeTab === "jobs" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Scrape Jobs</h2>
              <button onClick={() => { resetJobForm(); setShowNewJob(true); }} className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center gap-2 hover:bg-blue-700">
                <Plus className="w-4 h-4" /> New Job
              </button>
            </div>

            {/* Job Form Modal */}
            {showNewJob && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                <div className="bg-white rounded-xl p-6 w-full max-w-lg">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold">{editingJob ? "Edit Job" : "Create New Job"}</h3>
                    <button onClick={resetJobForm} className="text-gray-500 hover:text-gray-700"><X className="w-5 h-5" /></button>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Job Name (Optional)</label>
                      <input type="text" value={jobName} onChange={(e) => setJobName(e.target.value)} placeholder="My Price Scraper" className="w-full px-4 py-2 border rounded-lg" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">URL to Scrape *</label>
                      <input type="text" value={jobUrl} onChange={(e) => setJobUrl(e.target.value)} placeholder="https://example.com/products" className="w-full px-4 py-2 border rounded-lg" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Template (Optional)</label>
                      <select value={jobTemplateId || ""} onChange={(e) => setJobTemplateId(e.target.value ? Number(e.target.value) : undefined)} className="w-full px-4 py-2 border rounded-lg">
                        <option value="">No template - use defaults</option>
                        {templates.map(t => <option key={t.id} value={t.id}>{t.name} ({t.site_type})</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="flex gap-3 mt-6">
                    <button onClick={editingJob ? updateJob : createJob} disabled={loading || !jobUrl} className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50">
                      {editingJob ? "Save Changes" : "Create Job"}
                    </button>
                    <button onClick={resetJobForm} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                  </div>
                </div>
              </div>
            )}

            {/* Jobs Table */}
            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">URL</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Template</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Records</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {jobs.map((job) => (
                    <tr key={job.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium">{job.name || "-"}</td>
                      <td className="px-4 py-3 truncate max-w-xs text-sm">{job.url}</td>
                      <td className="px-4 py-3 text-sm">{job.template_id ? templates.find(t => t.id === job.template_id)?.name || "N/A" : "-"}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 text-xs rounded-full ${statusColors[job.status] || "bg-gray-100 text-gray-700"}`}>{job.status}</span>
                      </td>
                      <td className="px-4 py-3 text-sm">{job.total_records}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">{new Date(job.created_at).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          {job.status === "pending" && <button onClick={() => runJob(job.id)} className="p-1 text-green-600 hover:bg-green-50 rounded" title="Run"><Play className="w-4 h-4" /></button>}
                          {job.status === "running" && <button onClick={() => cancelJob(job.id)} className="p-1 text-orange-600 hover:bg-orange-50 rounded" title="Cancel"><StopCircle className="w-4 h-4" /></button>}
                          {job.status === "failed" && <button onClick={() => retryJob(job.id)} className="p-1 text-blue-600 hover:bg-blue-50 rounded" title="Retry"><RefreshCw className="w-4 h-4" /></button>}
                          {job.status === "completed" && (
                            <>
                              <button onClick={() => exportCsv(job.id)} className="p-1 text-purple-600 hover:bg-purple-50 rounded" title="Export CSV"><Download className="w-4 h-4" /></button>
                              <button onClick={() => loadRecords(job.id)} className="p-1 text-indigo-600 hover:bg-indigo-50 rounded" title="View Records"><FileText className="w-4 h-4" /></button>
                            </>
                          )}
                          <button onClick={() => openEditJob(job)} className="p-1 text-gray-600 hover:bg-gray-100 rounded" title="Edit"><Edit2 className="w-4 h-4" /></button>
                          <button onClick={() => setConfirmDelete(job.id)} className="p-1 text-red-600 hover:bg-red-50 rounded" title="Delete"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {jobs.length === 0 && (
                    <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">No jobs yet. Create one to get started.</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Error Message Display */}
            {selectedJob?.error_message && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h4 className="font-medium text-red-700 mb-1">Error Message:</h4>
                <p className="text-sm text-red-600">{selectedJob.error_message}</p>
              </div>
            )}

            {/* Records Table */}
            {selectedJob && records.length > 0 && (
              <div className="bg-white p-6 rounded-xl shadow-sm border">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Records for Job #{selectedJob.id}</h3>
                  <div className="flex gap-2">
                    <button onClick={() => exportCsv(selectedJob.id)} className="px-3 py-1 text-sm bg-purple-600 text-white rounded hover:bg-purple-700 flex items-center gap-1"><Download className="w-3 h-3" /> CSV</button>
                    <button onClick={() => exportJson(selectedJob.id)} className="px-3 py-1 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700 flex items-center gap-1"><Download className="w-3 h-3" /> JSON</button>
                  </div>
                </div>
                <div className="overflow-x-auto max-h-96">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b sticky top-0">
                      <tr>
                        {Object.keys(records[0]?.data || {}).map((key) => <th key={key} className="px-3 py-2 text-left font-medium text-gray-600 whitespace-nowrap">{key}</th>)}
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {records.map((record) => (
                        <tr key={record.id} className="hover:bg-gray-50">
                          {Object.values(record.data).map((value, idx) => <td key={idx} className="px-3 py-2 whitespace-nowrap">{String(value)}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Delete Confirmation Modal */}
            {confirmDelete && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                <div className="bg-white rounded-xl p-6 w-full max-w-md">
                  <h3 className="text-lg font-semibold mb-2">Confirm Delete</h3>
                  <p className="text-gray-600 mb-6">Are you sure you want to delete this job? This action cannot be undone.</p>
                  <div className="flex gap-3">
                    <button onClick={() => deleteJob(confirmDelete)} disabled={loading} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50">Delete</button>
                    <button onClick={() => setConfirmDelete(null)} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Templates Tab */}
        {activeTab === "templates" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Templates</h2>
              <button onClick={() => { resetTemplateForm(); setShowNewTemplate(true); }} className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center gap-2 hover:bg-blue-700">
                <Plus className="w-4 h-4" /> New Template
              </button>
            </div>

            {showNewTemplate && (
              <div className="bg-white p-6 rounded-xl shadow-sm border">
                <h3 className="text-lg font-semibold mb-4">{editingTemplate ? "Edit Template" : "Create Template"}</h3>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <input type="text" value={newTemplate.name} onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })} placeholder="Template Name" className="px-4 py-2 border rounded-lg" />
                  <input type="text" value={newTemplate.base_url} onChange={(e) => setNewTemplate({ ...newTemplate, base_url: e.target.value })} placeholder="Base URL (e.g., https://costco.ca)" className="px-4 py-2 border rounded-lg" />
                  <select value={newTemplate.site_type} onChange={(e) => setNewTemplate({ ...newTemplate, site_type: e.target.value })} className="px-4 py-2 border rounded-lg">
                    <option value="generic">Generic</option>
                    <option value="ecommerce">E-commerce</option>
                    <option value="directory">Business Directory</option>
                    <option value="maps">Google Maps</option>
                  </select>
                  <select value={newTemplate.scraping_method} onChange={(e) => setNewTemplate({ ...newTemplate, scraping_method: e.target.value })} className="px-4 py-2 border rounded-lg">
                    <option value="cloudscraper">Cloudscraper (Default)</option>
                    <option value="playwright">Playwright (JS Rendering)</option>
                    <option value="requests">Plain Requests</option>
                  </select>
                  <textarea value={newTemplate.selectors} onChange={(e) => setNewTemplate({ ...newTemplate, selectors: e.target.value })} placeholder='{"field": "selector"}' className="px-4 py-2 border rounded-lg col-span-2 font-mono text-sm" rows={5} />
                </div>
                <div className="flex gap-3">
                  <button onClick={createTemplate} disabled={loading || !newTemplate.name || !newTemplate.base_url} className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50">
                    {editingTemplate ? "Save Changes" : "Create"}
                  </button>
                  <button onClick={resetTemplateForm} className="px-6 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {templates.map((template) => (
                <div key={template.id} className="bg-white p-5 rounded-xl shadow-sm border">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold">{template.name}</h3>
                    <div className="flex gap-1">
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded">{template.site_type}</span>
                      <span className="text-xs bg-blue-100 px-2 py-1 rounded text-blue-700">{template.scraping_method}</span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 truncate mb-2">{template.base_url}</p>
                  <pre className="text-xs bg-gray-50 p-2 rounded overflow-x-auto max-h-32 mb-3">
                    {JSON.stringify(template.selectors, null, 2)}
                  </pre>
                  <div className="flex gap-2 justify-end">
                    <button onClick={() => openEditTemplate(template)} className="p-1.5 text-gray-600 hover:bg-gray-100 rounded" title="Edit Template">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => setConfirmDeleteTemplate(template.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded" title="Delete Template">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {templates.length === 0 && <p className="text-gray-500 col-span-3 text-center py-8">No templates yet. Create one to get started.</p>}
            </div>

            {/* Template Delete Confirmation Modal */}
            {confirmDeleteTemplate && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                <div className="bg-white rounded-xl p-6 w-full max-w-md">
                  <h3 className="text-lg font-semibold mb-2">Confirm Delete</h3>
                  <p className="text-gray-600 mb-6">Are you sure you want to delete this template? Any jobs using it might be affected.</p>
                  <div className="flex gap-3">
                    <button onClick={() => deleteTemplate(confirmDeleteTemplate)} disabled={loading} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50">Delete</button>
                    <button onClick={() => setConfirmDeleteTemplate(null)} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
