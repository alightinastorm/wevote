import Link from "next/link";

const sections = [
  {
    title: "Nations",
    description: "Manage countries and regions",
    href: "/admin/nations",
  },
  {
    title: "Parties",
    description: "Manage political parties",
    href: "/admin/parties",
  },
  {
    title: "Politicians",
    description: "Manage politicians and officials",
    href: "/admin/politicians",
  },
  {
    title: "Presidents",
    description: "Manage heads of state",
    href: "/admin/presidents",
  },
  {
    title: "Policies",
    description: "Manage policy proposals",
    href: "/admin/policies",
  },
];

export default function AdminDashboard() {
  return (
    <div>
      <h1 className="mb-8 text-3xl font-bold">Admin Dashboard</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {sections.map((section) => (
          <Link
            key={section.href}
            href={section.href}
            className="block rounded-lg border p-6 transition-shadow hover:shadow-md"
          >
            <h2 className="mb-2 text-xl font-semibold">{section.title}</h2>
            <p className="text-gray-600">{section.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

