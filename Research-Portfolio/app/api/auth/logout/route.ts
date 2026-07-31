import {
  expiredSessionCookie,
  logoutMember,
  safeReturnPath,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let returnTo = "/";
  try {
    const form = await request.formData();
    returnTo = safeReturnPath(form.get("returnTo"));
  } catch {
    returnTo = "/";
  }
  await logoutMember();
  return new Response(null, {
    status: 303,
    headers: {
      location: returnTo,
      "set-cookie": expiredSessionCookie(request),
      "cache-control": "no-store",
    },
  });
}
