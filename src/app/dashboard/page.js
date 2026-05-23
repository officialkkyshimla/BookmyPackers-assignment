'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function DashboardPage() {
  const [providers, setProviders] = useState([]);
  const [selectedProvider, setSelectedProvider] = useState('');
  const [providerData, setProviderData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [refreshInterval, setRefreshInterval] = useState(5000);
  const [lastUpdate, setLastUpdate] = useState('');

  useEffect(() => {
    const fetchProviders = async () => {
      try {
        const response = await fetch('/api/test-tools/providers');
        const data = await response.json();
        if (data.success) {
          setProviders(data.providers);
          if (data.providers.length > 0) {
            setSelectedProvider(data.providers[0]._1];
          }
        }
      } catch {
        setError('Unable to load providers.');
      }
    };
    fetchProviders();
  }, []);

  const fetchDashboardData = async (providerId) => {
    if (!providerId) return;

    try {
      setLoading(true);
      const response = await fetch(`/api/dashboard/${providerId}`);
      const data = await response.json();
      if (data.success) {
        setProviderData(data);
        setLastUpdate(new Date().toLocaleTimeString());
      } else {
        setError('Unable to load dashboard data.');
      }
    } catch {
      setError('Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedProvider) {
      fetchDashboardData(selectedProvider);
    }
  }, [selectedProvider]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (selectedProvider) {
        fetchDashboardData(selectedProvider);
      }
    }, refreshInterval);
    return () => clearInterval(interval);
  }, [selectedProvider, refreshInterval]);

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h1 className="text-3xl font-semibold text-slate-900 mb-2">Provider Dashboard</h1>
          <p className="text-slate-600">Simple dashboard for provider quotas and assigned leads.</p>
        </div>

        {error && <div className="rounded-lg bg-rose-50 border border-rose-200 p-4 text-rose-700">{error}</div>}

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Provider</label>
              <select
                value={selectedProvider}
                onChange={(e) => setSelectedProvider(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              >
                {providers.map((provider) => (
                  <option key={provider._id} value={provider._id}>
                    {provider.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Auto refresh</label>
              <select
                value={refreshInterval}
                onChange={(e) => setRefreshInterval(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              >
                <option value={2000}>2 seconds</option>
                <option value={5000}>5 seconds</option>
                <option value={10000}>10 seconds</option>
                <option value={30000}>30 seconds</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <button
              type="button"
              onClick={() => fetchDashboardData(selectedProvider)}
              className="rounded-lg bg-slate-900 text-white px-4 py-2 hover:bg-slate-800"
            >
              Refresh
            </button>
            <p className="text-sm text-slate-500">Last update: {lastUpdate || '—'}</p>
          </div>
        </div>

        {providerData && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg bg-slate-50 p-4 text-slate-700">
                <p className="text-sm">Quota</p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{providerData.provider.monthlyQuota}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-4 text-slate-700">
                <p className="text-sm">Received</p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{providerData.provider.leadsReceivedThisMonth}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-4 text-slate-700">
                <p className="text-sm">Remaining</p>
                <p className={`mt-2 text-2xl font-semibold ${providerData.provider.remainingQuota > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {providerData.provider.remainingQuota}
                </p>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">Assigned Leads</h2>
              {loading ? (
                <p className="text-slate-500">Loading leads…</p>
              ) : providerData.leads.length === 0 ? (
                <p className="text-slate-500">No leads assigned yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="px-3 py-3 text-sm text-slate-600">Name</th>
                        <th className="px-3 py-3 text-sm text-slate-600">Phone</th>
                        <th className="px-3 py-3 text-sm text-slate-600">Service</th>
                      </tr>
                    </thead>
                    <tbody>
                      {providerData.leads.map((lead) => (
                        <tr key={lead._id} className="border-b border-slate-100">
                          <td className="px-3 py-3 text-sm text-slate-800">{lead.name}</td>
                          <td className="px-3 py-3 text-sm text-slate-800">{lead.phone}</td>
                          <td className="px-3 py-3 text-sm text-slate-800">{lead.service}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="text-sm text-slate-600">
          <Link href="/" className="text-slate-900 underline">Back to Home</Link>
        </div>
      </div>
    </div>
  );
}
