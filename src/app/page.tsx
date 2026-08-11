import { redirect } from "next/navigation";
import { todayDateString } from "@/lib/date";

export default function Home() {
  redirect(`/day/${todayDateString()}`);
}
