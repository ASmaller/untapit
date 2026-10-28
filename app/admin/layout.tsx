import { verifySession } from "@/lib/session";

export default async function adminLayout({ children }: { children: React.ReactNode }) {
    await verifySession();

    return children;
}