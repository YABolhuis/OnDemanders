import { ANDROID_PACKAGE, androidCertFingerprints } from "@/lib/ondemanders";

/** Android App Links: lets the app open https://www.ondemanders.com/invite/* links. */
export function GET() {
  return Response.json([
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: ANDROID_PACKAGE,
        sha256_cert_fingerprints: androidCertFingerprints(),
      },
    },
  ]);
}
