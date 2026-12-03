import type { Metadata } from "next";
import AdminApp from "@/components/admin/AdminApp";
import "./admin.css";

export const metadata: Metadata = {
  title: "Leads · LP One owner dashboard",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminApp />;
}
