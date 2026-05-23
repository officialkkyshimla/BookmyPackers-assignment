'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function RequestServicePage() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    city: '',
    service: 'Service 1',
    description: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submittedLead, setSubmittedLead] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to submit lead');
      }

      const data = await response.json();
      setSuccess('Lead submitted successfully.');
      setSubmittedLead(data.lead);
      setFormData({
        name: '',
        phone: '',
        city: '',
        service: 'Service 1',
        description: '',
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto bg-white rounded-xl shadow-sm border border-slate-200 p-8">
        <h1 className="text-3xl font-semibold text-slate-900 mb-3">Request Service</h1>
        <p className="text-slate-600 mb-6">Submit a service request and get assigned to providers automatically.</p>

        {error && <div className="rounded-md bg-red-50 border border-red-200 p-3 mb-4 text-red-700">{error}</div>}
        {success && <div className="rounded-md bg-emerald-50 border border-emerald-200 p-3 mb-4 text-emerald-700">{success}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
              placeholder="Your name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
              placeholder="Phone number"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">City</label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
              placeholder="City"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Service</label>
            <select
              name="service"
              value={formData.service}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              <option value="Service 1">Service 1</option>
              <option value="Service 2">Service 2</option>
              <option value="Service 3">Service 3</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
              placeholder="Describe your request"
              rows="4"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-slate-900 text-white px-4 py-2 hover:bg-slate-800 disabled:bg-slate-400"
          >
            {loading ? 'Submitting...' : 'Submit Request'}
          </button>
        </form>

        <div className="mt-6 space-y-2 text-sm text-slate-600">
          <Link href="/" className="text-slate-900 underline">Back to Home</Link>
          <Link href="/dashboard" className="text-slate-900 underline">View Dashboard</Link>
        </div>

        {submittedLead && (
          <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4 text-slate-700">
            <p className="font-medium mb-2">Assigned Providers:</p>
            <ul className="list-disc list-inside space-y-1">
              {submittedLead.assignedProviders?.map((provider) => (
                <li key={provider._id}>{provider.name}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
