import { redirect } from "next/navigation";

export default function UsersRolesAddRedirectPage() {
  redirect("/institution-owner/users/add");
}
