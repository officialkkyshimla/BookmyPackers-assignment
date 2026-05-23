import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Provider from '@/lib/models/Provider';
import LeadAssignment from '@/lib/models/LeadAssignment';

export async function GET(req, { params }) {
  try {
    await connectDB();

    const { providerId } = params;

    // Get provider info
    const provider = await Provider.findById(providerId);
    if (!provider) {
      return NextResponse.json(
        { error: 'Provider not found' },
        { status: 404 }
      );
    }

    // Get assigned leads
    const assignments = await LeadAssignment.find({
      provider: providerId,
    })
      .populate('lead', 'name phone city service description status createdAt')
      .sort({ createdAt: -1 });

    const leads = assignments.map(a => a.lead);

    const remainingQuota = provider.monthlyQuota - provider.leadsReceivedThisMonth;

    return NextResponse.json(
      {
        success: true,
        provider: {
          _id: provider._id,
          providerNumber: provider.providerNumber,
          name: provider.name,
          monthlyQuota: provider.monthlyQuota,
          leadsReceivedThisMonth: provider.leadsReceivedThisMonth,
          remainingQuota: remainingQuota,
          lastQuotaReset: provider.lastQuotaReset,
        },
        leadsCount: leads.length,
        leads: leads,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching dashboard:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch dashboard' },
      { status: 500 }
    );
  }
}
