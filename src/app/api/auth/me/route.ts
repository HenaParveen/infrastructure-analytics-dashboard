import {
  NextRequest,
  NextResponse,
} from "next/server";


import {
  ApiError,
  errorResponse,
  PRIVATE_HEADERS,
} from "../../_shared/http";


import {
  readSessionToken,
  sessionCookie,
} from "../_server/session";


export const runtime = "nodejs";


export async function GET(request: NextRequest) {
  try {
    const session = await readSessionToken(
      request.cookies.get(
        sessionCookie().name
      )?.value
    );


    if (!session) {
      throw new ApiError(
        401,
        "UNAUTHENTICATED"
      );
    }


    return NextResponse.json(
      { user: session.user },
      { headers: PRIVATE_HEADERS }
    );
  } catch (error) {
    return errorResponse(error);
  }
}