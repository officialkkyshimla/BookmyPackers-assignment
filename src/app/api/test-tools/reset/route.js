import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Provider from '@/lib/models/Provider';
import Lead from '@/lib/models/Lead';
import LeadAssignment from '@/lib/models/LeadAssignment';

/**
 * Reset all data (for testing)
 */
export async function POST(req) {
  try {
    await connectDB();

    const action = req.nextUrl.searchParams.get('action');

    if (action === 'reset-all') {
      // Delete all leads and assignments
      await Lead.deleteMany({});
      await LeadAssignment.deleteMany({});

      // Reset provider quotas
      await Provider.updateMany(
        {},
        {
          leadsReceivedThisMonth: 0,
          lastQuotaReset: new Date(),
        }
      );

      return NextResponse.json(
        {
          success: true,
          message: 'All data reset successfully',
        },
        { status: 200 }
      );
    }

    if (action === 'reset-quotas') {
      // Reset only quotas
      await Provider.updateMany(
        {},
        {
          leadsReceivedThisMonth: 0,
          lastQuotaReset: new Date(),
        }
      );

      const providers = await Provider.find({});

      return NextResponse.json(
        {
          success: true,
          message: 'All provider quotas reset successfully',
          providers: providers,
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      { error: 'Invalid action' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error resetting data:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to reset data' },
      { status: 500 }
    );
  }
}
