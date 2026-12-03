import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  list: vi.fn(), retrieve: vi.fn(), createCoupon: vi.fn(), createCode: vi.fn(),
  checkout: vi.fn(),
}));
vi.mock('@tanstack/react-start', () => ({
  createServerFn: () => ({ middleware() { return this; }, inputValidator() { return this; }, handler: (handler: unknown) => handler }),
}));
vi.mock('@/integrations/supabase/auth-middleware', () => ({ requireSupabaseAuth: {} }));
vi.mock('../stripe.server', () => ({
  getStripeErrorMessage: (error: unknown) => String(error),
  createStripeClient: () => ({
    promotionCodes: { list: mocks.list, create: mocks.createCode },
    coupons: { retrieve: mocks.retrieve, create: mocks.createCoupon },
    prices: { list: vi.fn().mockResolvedValue({ data: [{ id: 'price_monthly' }] }) },
    customers: { search: vi.fn().mockResolvedValue({ data: [{ id: 'customer_owner' }] }) },
    checkout: { sessions: { create: mocks.checkout } },
  }),
}));
import { createProCheckout } from './pro.functions';

beforeEach(() => {
  vi.clearAllMocks();
  mocks.list.mockResolvedValue({ data: [] });
  mocks.retrieve.mockRejectedValue(new Error('No such coupon'));
  mocks.createCoupon.mockResolvedValue({});
  mocks.createCode.mockResolvedValue({});
  mocks.checkout.mockResolvedValue({ client_secret: 'test_checkout' });
});

async function checkout() {
  const handler = createProCheckout as unknown as (input: unknown) => Promise<unknown>;
  return handler({
    data: { environment: 'sandbox', priceId: 'pro_monthly_low', returnUrl: 'https://example.com/pro' },
    context: { userId: 'owner', claims: {}, supabase: { rpc: vi.fn().mockResolvedValue({ data: false }) } },
  });
}

describe('ROSACEA gives 50% off the first subscription period', () => {
  it('A customer can enter ROSACEA at checkout for 50% off the first month or year', async () => {
    await checkout();
    expect(mocks.createCoupon).toHaveBeenCalledWith(expect.objectContaining({ percent_off: 50, duration: 'once', name: 'ROSACEA' }));
    expect(mocks.createCode).toHaveBeenCalledWith(expect.objectContaining({ code: 'ROSACEA', promotion: { type: 'coupon', coupon: 'rosacea_promo_50_once' } }));
    expect(mocks.checkout).toHaveBeenCalledWith(expect.objectContaining({ allow_promotion_codes: true }));
  });
  it('A customer can still enter ROSEA for the existing 100% first-period discount', async () => {
    await checkout();
    expect(mocks.createCoupon).toHaveBeenCalledWith(expect.objectContaining({ percent_off: 100, duration: 'once', name: 'ROSEA' }));
  });
});
