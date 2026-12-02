"use server";

import { redirect } from "next/navigation";

/** Logged-out landing port. The header only renders this control for a signed-in visitor. */
export async function signOut(formData: FormData) {
  const redirectTo = formData.get("redirectTo");
  redirect(typeof redirectTo === "string" && redirectTo.startsWith("/") && !redirectTo.startsWith("//") ? redirectTo : "/");
}
