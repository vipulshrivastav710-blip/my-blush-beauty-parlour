import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminAuthProvider } from "@/components/admin/AdminAuthContext";
import { AdminShell } from "@/components/admin/AdminShell";
import { BUSINESS_CONFIG } from "@/config/business";

export const metadata: Metadata = {
  title: `Business Portal | ${BUSINESS_CONFIG.brandName}`,
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AdminAuthProvider>
      <AdminShell>{children}</AdminShell>
    </AdminAuthProvider>
  );
}
