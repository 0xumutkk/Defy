import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const searchQuery = searchParams.get("search") || "";
    
    const authHeader = request.headers.get("Authorization");
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };
    if (authHeader) {
      headers["Authorization"] = authHeader;
    }

    const response = await fetch(`https://testdashboard.getdefy.co/api/proxy/liveaml/search/?search=${encodeURIComponent(searchQuery)}`, {
      method: "GET",
      headers,
    });

    if (!response.ok) {
      return NextResponse.json({ code: response.status, message: "Failed to fetch search results", data: [] }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json(
      { code: 500, message: error.message || "Internal Server Error", data: [] },
      { status: 500 }
    );
  }
}
