import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Provider from '@/lib/models/Provider';
import Lead from '@/lib/models/Lead';
import { assignLeadToProviders } from '@/lib/utils/allocation';

/**
 * Generate test leads
 */
export async function POST(req) {
  try {
    await connectDB();

    const { count = 10 } = await req.json();

    const services = ['Service 1', 'Service 2', 'Service 3'];
    const createdLeads = [];

    for (let i = 0; i < count; i++) {
      const service = services[i % 3];
      const phone = `${9000000000 + i}`;

      try {
        const lead = await Lead.create({
          name: `Test Lead ${i + 1}`,
          phone,
          city: 'Test City',
          service,
          description: `Test lead generated for ${service}`,
          status: 'pending',
        });

        await assignLeadToProviders(lead);
        await lead.populate('assignedProviders', 'providerNumber name monthlyQuota leadsReceivedThisMonth');

        createdLeads.push(lead);
      } catch (error) {
        console.error(`Error creating test lead ${i + 1}:`, error.message);
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: `Generated ${createdLeads.length} test leads`,
        leadsGenerated: createdLeads.length,
        leads: createdLeads,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error generating test leads:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate test leads' },
      { status: 500 }
    );
  }
}
