export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center gap-6">
        <a
          href="/assessments"
          className="font-semibold text-gray-900 hover:text-gray-700"
        >
          Marking.ai - Internal Dashboard
        </a>
      </nav>
      <main className="max-w-7xl mx-auto px-6 py-8">{children}</main>
    </div>
  );
}
