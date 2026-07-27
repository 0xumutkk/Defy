import { NextRequest, NextResponse } from "next/server";

const UPSTREAM = "https://testdashboard.getdefy.co/api/proxy/investigate/save/";

export async function POST(req: NextRequest) {
  const token = req.headers.get("authorization") ?? "";
  const body = await req.json();

  const res = await fetch(UPSTREAM, {
    method: "POST",
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const resBody = await res.text();
  
  if (!res.ok) {
    console.error(`Save API Error (${res.status}):`, resBody);
  }

  return new NextResponse(resBody, {
    status: res.status,
    headers: { "Content-Type": "application/json" },
  });
}
