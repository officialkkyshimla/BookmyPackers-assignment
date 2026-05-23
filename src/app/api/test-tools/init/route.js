import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Provider from '@/lib/models/Provider';

/**
 * Initialize database with seed data
 */
export async function POST(req) {
  try {
    await connectDB();

    // Create 8 providers
    const providers = [];
    for (let i = 1; i <= 8; i++) {
      let provider = await Provider.findOne({ providerNumber: i });

      if (!provider) {
        provider = await Provider.create({
          providerNumber: i,
          name: `Provider ${i}`,
          monthlyQuota: 10,
          leadsReceivedThisMonth: 0,
        });
      }

      providers.push(provider);
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Database initialized with seed data',
        providers: providers,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error initializing database:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to initialize database' },
      { status: 500 }
    );
  }
}

/**
 * Reset provider's quota to 10
 */
export async function PUT(req) {
  try {
    await connectDB();

    const { providerId } = await req.json();

    if (!providerId) {
      return NextResponse.json(
        { error: 'Missing providerId' },
        { status: 400 }
      );
    }

    const provider = await Provider.findById(providerId);
    if (!provider) {
      return NextResponse.json(
        { error: 'Provider not found' },
        { status: 404 }
      );
    }

    provider.leadsReceivedThisMonth = 0;
    provider.lastQuotaReset = new Date();
    await provider.save();

    return NextResponse.json(
      {
        success: true,
        message: 'Provider quota reset successfully',
        provider: {
          _id: provider._id,
          providerNumber: provider.providerNumber,
          monthlyQuota: provider.monthlyQuota,
          leadsReceivedThisMonth: 0,
          remainingQuota: provider.monthlyQuota,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error resetting quota:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to reset quota' },
      { status: 500 }
    );
  }
}
