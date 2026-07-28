import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const address = searchParams.get("address");
    const network = searchParams.get("network") || "eth";
    
    if (!address) {
      return NextResponse.json({ code: 400, message: "Missing address" }, { status: 400 });
    }

    const authHeader = request.headers.get("Authorization");
    const targetUrl = `https://testdashboard.getdefy.co/api/proxy/analyze/dashboard/wallet_detail/?address=${address}&network=${network}`;

    const response = await fetch(targetUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
    });

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Analyze Wallet Detail API Error:", error);
    return NextResponse.json(
      { code: 500, message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
