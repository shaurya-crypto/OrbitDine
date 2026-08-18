import { NextResponse } from 'next/server';
import { RestaurantAnalyticsEngine } from '@/lib/analytics/engines/RestaurantAnalyticsEngine';

export async function GET() {
  const restId = "6a257b865af439fb113fe893";
  const result = await RestaurantAnalyticsEngine.calculateFinancials(restId, "test_event");
  return NextResponse.json(result);
}
