import { revalidateTag } from "next/cache";
import { parseBody } from "next-sanity/webhook";
import type { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return Response.json({ error: "Webhook is not configured." }, { status: 503 });
  }

  let payload: unknown;
  try {
    const { isValidSignature, body } = await parseBody<unknown>(request, secret);
    if (!isValidSignature) {
      return Response.json({ error: "Invalid signature." }, { status: 401 });
    }
    payload = body;
  } catch {
    return Response.json({ error: "Invalid webhook request." }, { status: 400 });
  }

  const type = payload && typeof payload === "object" && "_type" in payload ? payload._type : undefined;
  switch (type) {
    case "shirt":
    case "club":
    case "league":
      revalidateTag("collection", { expire: 0 });
      break;
    case "article":
    case "category":
      revalidateTag("blog", { expire: 0 });
      break;
    default:
      return Response.json({ error: "Unsupported document type." }, { status: 400 });
  }

  return Response.json({ revalidated: true });
}
