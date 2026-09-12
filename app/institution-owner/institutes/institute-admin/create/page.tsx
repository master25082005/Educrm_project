import { redirect } from "next/navigation";

export default function CreateInstituteAdminLegacyRedirectPage() {
  redirect("/institution-owner/users/add");
}
