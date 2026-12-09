import { appleTeamId, IOS_BUNDLE_ID } from "@/lib/ondemanders";

/**
 * iOS Universal Links: lets the app open https://www.ondemanders.com/invite/* links. Apple needs
 * this without a file extension, served as JSON and without redirects.
 */
export function GET() {
  return Response.json({
    applinks: {
      details: [
        {
          appIDs: [`${appleTeamId()}.${IOS_BUNDLE_ID}`],
          components: [{ "/": "/invite/*", comment: "Referral invites" }],
        },
      ],
    },
  });
}
