import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-sm border border-slate-200 p-8">
        <h1 className="text-4xl font-semibold text-slate-900 mb-4">Prowider Lead Distribution</h1>
        <p className="text-slate-600 mb-8">
          Simple lead assignment and provider dashboard for service requests.
        </p>

        <div className="space-y-4">
          <Link href="/request-service" className="block w-full text-center px-4 py-3 bg-slate-900 text-white rounded-lg hover:bg-slate-800">
            Request Service
          </Link>
          <Link href="/dashboard" className="block w-full text-center px-4 py-3 bg-slate-100 text-slate-900 rounded-lg hover:bg-slate-200">
            Provider Dashboard
          </Link>
          <Link href="/test-tools" className="block w-full text-center px-4 py-3 bg-slate-100 text-slate-900 rounded-lg hover:bg-slate-200">
            Test Tools
          </Link>
        </div>

        <div className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 mb-3">Features</h2>
          <ul className="space-y-2 text-slate-600">
            <li>• Automatic provider assignment</li>
            <li>• Duplicate phone/service protection</li>
            <li>• Fair round-robin distribution</li>
            <li>• Quota tracking and webhook reset</li>
            <li>• Simple provider dashboard</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
