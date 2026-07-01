import { NextResponse, NextRequest } from "next/server";
import { verifyAccessToken, verifyRefreshToken } from "@/lib/auth/jwt";

export async function GET(req: NextRequest) {
  try {
    const accessToken = req.cookies?.get("accessToken")?.value;
    let payload = null;

    if (accessToken) {
      payload = await verifyAccessToken(accessToken);
    }

    if (!payload) {
      const refreshToken = req.cookies?.get("refreshToken")?.value;
      if (refreshToken) {
        payload = await verifyRefreshToken(refreshToken);
      }
    }

    if (!payload) {
      return NextResponse.json({ authenticated: false });
    }

    return NextResponse.json({ 
      authenticated: true,
      roles: payload.roles || (payload as any).role ? [(payload as any).role] : [],
      userId: payload.userId,
      restaurantId: payload.restaurantId
    });
  } catch (error) {
    return NextResponse.json({ authenticated: false });
  }
}
