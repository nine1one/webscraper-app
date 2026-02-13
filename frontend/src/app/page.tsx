"use client";

import { useState, useEffect } from "react";
import { API } from "@/lib/api";
import { Analytics, ScrapeJob, Record, Template } from "@/types";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from "recharts";
import {
  Activity, Database, FileText, Plus, Play, Trash2,
  LayoutTemplate, Settings, RefreshCw
} from "lucide-react";

const COLORS = ["#10b981", "#ef4444", "#f59e0b", "#6366f1"];

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [jobs, setJobs] = useState<ScrapeJob[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [records, setRecords] = useState<Record[]>([]);
  const [selectedJob, setSelectedJob] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [showNewJob, setShowNewJob] = useState(false);
  const [showNewTemplate, setShowNewTemplate] = useState(false);
  const [newUrl, setNewUrl] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
  const [newTemplate, setNewTemplate] = useState({
    name: "",
    base_url: "",
    site_type: "generic",
    selectors: "{}",
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [analyticsData, jobsData, templatesData] = await Promise.all([
        API.getAnalytics(),
        API.getJobs(),
        API.getTemplates(),
      ]);
      setAnalytics(analyticsData);
      setJobs(jobsData);
      setTemplates(templatesData);
    } catch (error) {
      console.error("Failed to load data:", error);
    }
  }

  async function createJob() {
    if (!newUrl) return;
    setLoading(true);
    try {
      await API.createJob({
        url: newUrl,
        template_id: selectedTemplateId ? parseInt(selectedTemplateId) : undefined
      });
      setNewUrl("");
      setSelectedTemplateId("");
      setShowNewJob(false);
      await loadData();
    } catch (error) {
      console.error("Failed to create job:", error);
    }
    setLoading(false);
  }

  async function runJob(jobId: number) {
    setLoading(true);
    try {
      await API.runJob(jobId);
      await loadData();
    } catch (error) {
      console.error("Failed to run job:", error);
    }
    setLoading(false);
  }

  async function deleteJob(jobId: number) {
    if (!confirm("Are you sure you want to delete this job?")) return;
    setLoading(true);
    try {
      await API.deleteJob(jobId);
      await loadData();
      if (selectedJob === jobId) {
        setSelectedJob(null);
        setRecords([]);
      }
    } catch (error) {
      console.error("Failed to delete job:", error);
    }
    setLoading(false);
  }

  async function loadRecords(jobId: number) {
    setSelectedJob(jobId);
    const data = await API.getJobRecords(jobId);
    setRecords(data);
  }

  async function createTemplate() {
    if (!newTemplate.name || !newTemplate.base_url) return;
    setLoading(true);
    try {
      await API.createTemplate({
        ...newTemplate,
        selectors: JSON.parse(newTemplate.selectors),
      });
      setNewTemplate({ name: "", base_url: "", site_type: "generic", selectors: "{}" });
      setShowNewTemplate(false);
      await loadData();
    } catch (error) {
      console.error("Failed to create template:", error);
    }
    setLoading(false);
  }

  const pieData = analytics ? [
    { name: "Completed", value: analytics.completed_jobs },
    { name: "Failed", value: analytics.failed_jobs },
    { name: "Pending/Running", value: analytics.total_jobs - analytics.completed_jobs - analytics.failed_jobs },
  ] : [];

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Database className="w-6 h-6" />
            Web Scraper Platform
          </h1>
          <div className="flex gap-4">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`px-4 py-2 rounded-lg flex items-center gap-2 ${activeTab === "dashboard" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}
            >
              <Activity className="w-4 h-4" /> Dashboard
            </button>
            <button
              onClick={() => setActiveTab("jobs")}
              className={`px-4 py-2 rounded-lg flex items-center gap-2 ${activeTab === "jobs" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}
            >
              <FileText className="w-4 h-4" /> Jobs
            </button>
            <button
              onClick={() => setActiveTab("templates")}
              className={`px-4 py-2 rounded-lg flex items-center gap-2 ${activeTab === "templates" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}
            >
              <LayoutTemplate className="w-4 h-4" /> Templates
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6">
        {activeTab === "dashboard" && analytics && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white p-6 rounded-xl shadow-sm border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Total Jobs</p>
                    <p className="text-2xl font-bold">{analytics.total_jobs}</p>
                  </div>
                  <Activity className="w-8 h-8 text-blue-500" />
                </div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Completed</p>
                    <p className="text-2xl font-bold text-green-600">{analytics.completed_jobs}</p>
                  </div>
                  <FileText className="w-8 h-8 text-green-500" />
                </div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Failed</p>
                    <p className="text-2xl font-bold text-red-600">{analytics.failed_jobs}</p>
                  </div>
                  <Trash2 className="w-8 h-8 text-red-500" />
                </div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Total Records</p>
                    <p className="text-2xl font-bold">{analytics.total_records}</p>
                  </div>
                  <Database className="w-8 h-8 text-purple-500" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border">
                <h3 className="text-lg font-semibold mb-4">Job Status Distribution</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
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
                      <span className={`px-2 py-1 text-xs rounded-full ${job.status === "completed" ? "bg-green-100 text-green-700" :
                        job.status === "failed" ? "bg-red-100 text-red-700" :
                          job.status === "running" ? "bg-blue-100 text-blue-700" :
                            "bg-gray-100 text-gray-700"
                        }`}>
                        {job.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "jobs" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Scrape Jobs</h2>
              <button
                onClick={() => setShowNewJob(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center gap-2 hover:bg-blue-700"
              >
                <Plus className="w-4 h-4" /> New Job
              </button>
            </div>

            {showNewJob && (
              <div className="bg-white p-6 rounded-xl shadow-sm border">
                <h3 className="text-lg font-semibold mb-4">Create New Job</h3>
                <div className="flex gap-4">
                  <div className="flex flex-col gap-4 flex-1">
                    <input
                      type="text"
                      value={newUrl}
                      onChange={(e) => setNewUrl(e.target.value)}
                      placeholder="Enter URL to scrape"
                      className="px-4 py-2 border rounded-lg w-full"
                    />
                    <select
                      value={selectedTemplateId}
                      onChange={(e) => setSelectedTemplateId(e.target.value)}
                      className="px-4 py-2 border rounded-lg w-full"
                    >
                      <option value="">Select Template (Optional)</option>
                      {templates.map(t => (
                        <option key={t.id} value={t.id}>{t.name} ({t.site_type})</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={createJob}
                      disabled={loading || !newUrl}
                      className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 h-full"
                    >
                      Create
                    </button>
                    <button
                      onClick={() => setShowNewJob(false)}
                      className="px-6 py-2 border rounded-lg hover:bg-gray-50 h-full"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">URL</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Records</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {jobs.map((job) => (
                    <tr key={job.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 truncate max-w-xs">{job.url}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 text-xs rounded-full ${job.status === "completed" ? "bg-green-100 text-green-700" :
                          job.status === "failed" ? "bg-red-100 text-red-700" :
                            job.status === "running" ? "bg-blue-100 text-blue-700" :
                              "bg-gray-100 text-gray-700"
                          }`}>
                          {job.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">{job.total_records}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(job.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => runJob(job.id)}
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                            title="Run"
                          >
                            <Play className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => loadRecords(job.id)}
                            className="p-1 text-purple-600 hover:bg-purple-50 rounded"
                            title="View Records"
                          >
                            <FileText className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteJob(job.id)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            async function downloadCsv(jobId: number) {
    try {
      const data = await API.exportCsv(jobId);
            const blob = new Blob([data.csv], {type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = data.filename;
            a.click();
            window.URL.revokeObjectURL(url);
    } catch (error) {
              console.error("Failed to export CSV:", error);
    }
  }

            // ... inside Records view ...
            {selectedJob && records.length > 0 && (
              <div className="bg-white p-6 rounded-xl shadow-sm border">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">Records for Job #{selectedJob}</h3>
                  <button
                    onClick={() => downloadCsv(selectedJob)}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg flex items-center gap-2 hover:bg-green-700 text-sm"
                  >
                    <FileText className="w-4 h-4" /> Export CSV
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        {Object.keys(records[0]?.data || {}).map((key) => (
                          <th key={key} className="px-4 py-2 text-left font-medium text-gray-600">{key}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {records.map((record) => (
                        <tr key={record.id}>
                          {Object.values(record.data).map((value, idx) => (
                            <td key={idx} className="px-4 py-2">{String(value)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "templates" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Templates</h2>
              <button
                onClick={() => setShowNewTemplate(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center gap-2 hover:bg-blue-700"
              >
                <Plus className="w-4 h-4" /> New Template
              </button>
            </div>

            {showNewTemplate && (
              <div className="bg-white p-6 rounded-xl shadow-sm border">
                <h3 className="text-lg font-semibold mb-4">Create Template</h3>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <input
                    type="text"
                    value={newTemplate.name}
                    onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
                    placeholder="Template Name"
                    className="px-4 py-2 border rounded-lg"
                  />
                  <input
                    type="text"
                    value={newTemplate.base_url}
                    onChange={(e) => setNewTemplate({ ...newTemplate, base_url: e.target.value })}
                    placeholder="Base URL"
                    className="px-4 py-2 border rounded-lg"
                  />
                  <select
                    value={newTemplate.site_type}
                    onChange={(e) => setNewTemplate({ ...newTemplate, site_type: e.target.value })}
                    className="px-4 py-2 border rounded-lg"
                  >
                    <option value="generic">Generic</option>
                    <option value="ecommerce">E-commerce</option>
                    <option value="directory">Business Directory</option>
                    <option value="maps">Google Maps</option>
                  </select>
                  <textarea
                    value={newTemplate.selectors}
                    onChange={(e) => setNewTemplate({ ...newTemplate, selectors: e.target.value })}
                    placeholder='{"field": "selector"}'
                    className="px-4 py-2 border rounded-lg col-span-2 font-mono text-sm"
                    rows={3}
                  />
                </div>
                <div className="flex gap-4">
                  <button
                    onClick={createTemplate}
                    disabled={loading || !newTemplate.name || !newTemplate.base_url}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                  >
                    Create
                  </button>
                  <button
                    onClick={() => setShowNewTemplate(false)}
                    className="px-6 py-2 border rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {templates.map((template) => (
                <div key={template.id} className="bg-white p-6 rounded-xl shadow-sm border">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold">{template.name}</h3>
                    <span className="text-xs bg-gray-100 px-2 py-1 rounded">{template.site_type}</span>
                  </div>
                  <p className="text-sm text-gray-500 truncate mb-2">{template.base_url}</p>
                  <pre className="text-xs bg-gray-50 p-2 rounded overflow-x-auto">
                    {JSON.stringify(template.selectors, null, 2)}
                  </pre>
                </div>
              ))}
              {templates.length === 0 && (
                <p className="text-gray-500 col-span-3 text-center py-8">
                  No templates yet. Create one to get started.
                </p>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
