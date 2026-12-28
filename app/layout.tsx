import "./globals.css";

export const metadata = {
  title: "Video Analytics Simulation Platform",
  description:
    "A sandbox for testing video platform engagement metrics and recommendation algorithm behavior",
};

export default function RootLayout({
  children,
}: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-900 text-white min-h-screen flex flex-col">
        <header className="w-full border-b border-gray-800 bg-gray-900 p-4">
          <nav className="max-w-7xl mx-auto flex justify-between items-center">
            <a href="/" className="text-xl font-bold flex items-center gap-2">
              <span className="text-blue-400">▶</span> Video Analytics Simulator
            </a>
            <a href="/dashboard" className="bg-blue-600 hover:bg-blue-500 text-white py-2 px-4 rounded-md transition-colors">
              Dashboard
            </a>
          </nav>
        </header>
        <main className="flex-1 flex flex-col items-center justify-center p-8">
          {children}
        </main>
      </body>
    </html>
  );
}