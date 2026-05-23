import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Provider from '@/lib/models/Provider';
import WebhookLog from '@/lib/models/WebhookLog';

/**
 * Webhook for payment confirmation
 * Resets provider's monthly quota
 * Supports idempotency via webhookId
 */
export async function POST(req) {
  try {
    await connectDB();

    const { webhookId, providerId } = await req.json();

    // Validate required fields
    if (!webhookId || !providerId) {
      return NextResponse.json(
        { error: 'Missing webhookId or providerId' },
        { status: 400 }
      );
    }

    // Check if webhook was already processed (idempotency)
    const existingLog = await WebhookLog.findOne({ webhookId });
    if (existingLog) {
      // Return same response for idempotency
      return NextResponse.json(
        {
          success: true,
          message: 'Webhook already processed',
          idempotent: true,
        },
        { status: 200 }
      );
    }

    // Get provider
    const provider = await Provider.findById(providerId);
    if (!provider) {
      // Log failed attempt
      await WebhookLog.create({
        webhookId,
        type: 'quota_reset',
        providerId,
        status: 'failed',
      });

      return NextResponse.json(
        { error: 'Provider not found' },
        { status: 404 }
      );
    }

    // Reset quota
    provider.leadsReceivedThisMonth = 0;
    provider.lastQuotaReset = new Date();
    await provider.save();

    // Log successful webhook
    await WebhookLog.create({
      webhookId,
      type: 'quota_reset',
      providerId,
      status: 'success',
    });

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
    console.error('Error processing webhook:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to process webhook' },
      { status: 500 }
    );
  }
}
