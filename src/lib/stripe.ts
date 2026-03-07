import Stripe from 'stripe';

export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2025-02-24.acacia',
    })
  : null;

const stripeMockMode =
  process.env.NODE_ENV === 'production'
    ? process.env.STRIPE_MOCK_MODE === 'true'
    : process.env.STRIPE_MOCK_MODE !== 'false';

export interface PaymentIntent {
  amount: number;
  currency: string;
  metadata?: Record<string, string>;
}

export const createPaymentIntent = async (data: PaymentIntent) => {
  try {
    if (!stripe) {
      if (!stripeMockMode) {
        return { success: false, error: new Error('Stripe not initialized') };
      }
      return {
        success: true,
        clientSecret: `pi_mock_${Date.now()}_secret_mock`,
      };
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: data.amount,
      currency: data.currency,
      metadata: data.metadata,
      automatic_payment_methods: {
        enabled: true,
      },
    });

    return { success: true, clientSecret: paymentIntent.client_secret };
  } catch (error) {
    return { success: false, error: error as Error };
  }
};

export const confirmPayment = async (paymentIntentId: string) => {
  try {
    if (!stripe) {
      if (!stripeMockMode) {
        return { success: false, error: new Error('Stripe not initialized') };
      }
      return {
        success: true,
        paymentIntent: {
          id: paymentIntentId,
          status: 'succeeded',
          livemode: false,
        },
      };
    }

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    return { success: true, paymentIntent };
  } catch (error) {
    return { success: false, error: error as Error };
  }
};
