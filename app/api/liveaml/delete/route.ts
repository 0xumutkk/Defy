import { NextResponse } from "next/server";

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const address = searchParams.get("address");

    if (!address) {
      return NextResponse.json(
        { code: 400, message: "Address is required", data: null },
        { status: 400 }
      );
    }

    const authHeader = request.headers.get("Authorization");
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };
    if (authHeader) {
      headers["Authorization"] = authHeader;
    }

    const response = await fetch(`https://testdashboard.getdefy.co/api/proxy/liveaml/delete/?address=${address}&request_type=delete_address`, {
      method: "DELETE",
      headers,
    });

    if (!response.ok) {
      return NextResponse.json(
        { code: response.status, message: "Failed to delete wallet", data: null },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json(
      { code: 500, message: error.message || "Internal Server Error", data: null },
      { status: 500 }
    );
  }
}
