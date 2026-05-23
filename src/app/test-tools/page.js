'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function TestToolsPage() {
  const [providers, setProviders] = useState([]);
  const [selectedProvider, setSelectedProvider] = useState('');
  const [leadCount, setLeadCount] = useState(10);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const fetchProviders = async () => {
      try {
        const response = await fetch('/api/test-tools/providers');
        const data = await response.json();
        if (data.success) {
          setProviders(data.providers);
          if (data.providers.length > 0) {
            setSelectedProvider(data.providers[0]._id);
          }
        }
      } catch (err) {
        setMessageType('error');
        setMessage('Unable to load providers.');
      }
    };

    fetchProviders();
  }, []);

  const addLog = (msg) => {
    const log = `[${new Date().toLocaleTimeString()}] ${msg}`;
    setLogs((prev) => [log, ...prev].slice(0, 50));
  };

  const runAction = async (url, options, successText) => {
    setLoading(true);
    setMessage('');
    try {
      const response = await fetch(url, options);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Request failed');
      }
      setMessageType('success');
      setMessage(successText);
      addLog(successText);
      return data;
    } catch (err) {
      setMessageType('error');
      setMessage(err.message);
      addLog(`Error: ${err.message}`);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const refreshProviders = async () => {
    const response = await fetch('/api/test-tools/providers');
    const data = await response.json();
    if (data.success) {
      setProviders(data.providers);
    }
  };

  const handleInitDatabase = async () => {
    const data = await runAction('/api/test-tools/init', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) }, 'Database initialized successfully.');
    if (data) refreshProviders();
  };

  const handleResetAllData = async () => {
    if (!confirm('This will delete all leads and reset quotas. Continue?')) return;
    await runAction('/api/test-tools/reset?action=reset-all', { method: 'POST' }, 'All data reset successfully.');
  };

  const handleResetQuotas = async () => {
    if (!confirm('This will reset all provider quotas to 10. Continue?')) return;
    const data = await runAction('/api/test-tools/reset?action=reset-quotas', { method: 'POST' }, 'All quotas reset successfully.');
    if (data) refreshProviders();
  };

  const handleGenerateLeads = async () => {
    await runAction('/api/test-tools/generate-leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ count: leadCount }) }, `Generated ${leadCount} test leads.`);
  };

  const handleWebhookPaymentConfirm = async () => {
    if (!selectedProvider) {
      setMessageType('error');
      setMessage('Please select a provider first.');
      return;
    }
    const data = await runAction('/api/webhook/payment-confirm', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ webhookId: `webhook-${Date.now()}`, providerId: selectedProvider }) }, 'Webhook payment confirm processed.');
    if (data) refreshProviders();
  };

  const handleWebhookIdempotency = async () => {
    if (!selectedProvider) {
      setMessageType('error');
      setMessage('Please select a provider first.');
      return;
    }
    const webhookId = 'idempotency-test-webhook';
    for (let i = 0; i < 3; i += 1) {
      await fetch('/api/webhook/payment-confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ webhookId, providerId: selectedProvider }),
      });
    }
    setMessageType('success');
    setMessage('Webhook idempotency test completed.');
    addLog('Webhook idempotency test completed.');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h1 className="text-3xl font-semibold text-slate-900 mb-2">Test Tools</h1>
          <p className="text-slate-600">Run database and webhook tests in one place.</p>
        </div>

        {message && (
          <div className={`rounded-lg p-4 ${messageType === 'success' ? 'bg-emerald-50 border border-emerald-200 text-emerald-700' : 'bg-rose-50 border border-rose-200 text-rose-700'}`}>
            {message}
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">Database</h2>
            <button onClick={handleInitDatabase} disabled={loading} className="w-full rounded-lg bg-slate-900 text-white px-4 py-2 hover:bg-slate-800 disabled:bg-slate-400">Initialize Database</button>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">Reset Data</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <button onClick={handleResetAllData} disabled={loading} className="w-full rounded-lg bg-rose-600 text-white px-4 py-2 hover:bg-rose-700 disabled:bg-slate-400">Reset All Data</button>
              <button onClick={handleResetQuotas} disabled={loading} className="w-full rounded-lg bg-amber-600 text-white px-4 py-2 hover:bg-amber-700 disabled:bg-slate-400">Reset Quotas</button>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">Webhook Tests</h2>
            <div className="space-y-3">
              <select value={selectedProvider} onChange={(e) => setSelectedProvider(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2">
                <option value="">Select provider</option>
                {providers.map((provider) => (
                  <option key={provider._id} value={provider._id}>
                    {provider.name} (Provider {provider.providerNumber})
                  </option>
                ))}
              </select>
              <button onClick={handleWebhookPaymentConfirm} disabled={loading || !selectedProvider} className="w-full rounded-lg bg-blue-600 text-white px-4 py-2 hover:bg-blue-700 disabled:bg-slate-400">Payment Confirm Webhook</button>
              <button onClick={handleWebhookIdempotency} disabled={loading || !selectedProvider} className="w-full rounded-lg bg-indigo-600 text-white px-4 py-2 hover:bg-indigo-700 disabled:bg-slate-400">Idempotency Test</button>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">Lead Generation</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input type="number" min="1" max="100" value={leadCount} onChange={(e) => setLeadCount(Number(e.target.value))} className="rounded-lg border border-slate-300 px-3 py-2" />
              <button onClick={handleGenerateLeads} disabled={loading} className="w-full rounded-lg bg-emerald-600 text-white px-4 py-2 hover:bg-emerald-700 disabled:bg-slate-400">Generate Leads</button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-3">Logs</h2>
          {logs.length === 0 ? (
            <p className="text-slate-500">No logs yet.</p>
          ) : (
            <div className="space-y-2 text-slate-700 text-sm">
              {logs.map((log, index) => (
                <p key={index} className="rounded bg-slate-50 p-2">{log}</p>
              ))}
            </div>
          )}
        </div>

        <div className="text-sm text-slate-600">
          <Link href="/" className="text-slate-900 underline">Back to Home</Link>
        </div>
      </div>
    </div>
  );
}
