import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Provider from '@/lib/models/Provider';

/**
 * Get all providers
 */
export async function GET(req) {
  try {
    await connectDB();

    const providers = await Provider.find({}).sort({ providerNumber: 1 });

    return NextResponse.json(
      {
        success: true,
        providers: providers,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching providers:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch providers' },
      { status: 500 }
    );
  }
}
