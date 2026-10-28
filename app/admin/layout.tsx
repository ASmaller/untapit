import { verifySession } from "@/lib/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
    await verifySession();

    return children;
}