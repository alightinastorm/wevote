"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "@/lib/auth-client";

const navItems = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/nations", label: "Nations" },
  { href: "/admin/parties", label: "Parties" },
  { href: "/admin/politicians", label: "Politicians" },
  { href: "/admin/presidents", label: "Presidents" },
  { href: "/admin/policies", label: "Policies" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session, isPending } = useSession();

  if (isPending) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="mb-4 text-2xl font-bold">Admin Access Required</h1>
          <p className="mb-4">Please sign in to access the admin area.</p>
          <Link href="/auth/signin" className="text-blue-600 hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 border-r bg-gray-50 p-4">
        <h1 className="mb-6 text-xl font-bold">WeVote Admin</h1>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`block rounded px-3 py-2 ${
                  isActive ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-gray-200"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-8 border-t pt-4">
          <p className="text-sm text-gray-600">Signed in as:</p>
          <p className="font-medium">{session.user.email}</p>
        </div>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}

