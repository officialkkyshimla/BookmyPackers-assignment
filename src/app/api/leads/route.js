import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Lead from '@/lib/models/Lead';
import { assignLeadToProviders } from '@/lib/utils/allocation';

export async function POST(req) {
  try {
    await connectDB();

    const { name, phone, city, service, description } = await req.json();

    // Validate required fields
    if (!name || !phone || !city || !service) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check for duplicate lead (same phone + service)
    const existingLead = await Lead.findOne({ phone, service });
    if (existingLead) {
      return NextResponse.json(
        { error: 'A lead with this phone number for this service already exists' },
        { status: 409 }
      );
    }

    // Create new lead
    const lead = await Lead.create({
      name,
      phone,
      city,
      service,
      description,
      status: 'pending',
    });

    // Assign to providers automatically
    await assignLeadToProviders(lead);

    // Populate assigned providers
    await lead.populate('assignedProviders', 'providerNumber name monthlyQuota leadsReceivedThisMonth');

    return NextResponse.json(
      {
        success: true,
        message: 'Lead created and assigned successfully',
        lead: lead,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating lead:', error);

    // Handle duplicate key error
    if (error.code === 11000) {
      return NextResponse.json(
        { error: 'A lead with this phone number for this service already exists' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'Failed to create lead' },
      { status: 500 }
    );
  }
}

export async function GET(req) {
  try {
    await connectDB();

    const leads = await Lead.find({})
      .populate('assignedProviders', 'providerNumber name monthlyQuota leadsReceivedThisMonth')
      .sort({ createdAt: -1 })
      .limit(100);

    return NextResponse.json(
      {
        success: true,
        leads: leads,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching leads:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch leads' },
      { status: 500 }
    );
  }
}
