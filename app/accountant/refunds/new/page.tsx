import { redirect } from "next/navigation";

export default function NewRefundPage() {
  redirect("/accountant/refunds?view=new");
}
