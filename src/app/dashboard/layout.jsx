export const metadata = {
  title: 'CMS Admin Studio | Star Engineering Corporation',
  description: 'Centralized headless CMS and engineering content dashboard.',
};

export default function DashboardLayout({ children }) {
  return <div className="min-h-screen">{children}</div>;
}
