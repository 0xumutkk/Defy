import { NextRequest, NextResponse } from "next/server";

const UPSTREAM = "https://testdashboard.getdefy.co/api/proxy/investigate/search_address/";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const url = `${UPSTREAM}?${searchParams.toString()}`;

  const token = req.headers.get("authorization") ?? "";

  const res = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });

  const body = await res.text();
  return new NextResponse(body, {
    status: res.status,
    headers: { "Content-Type": "application/json" },
  });
}
