import './globals.css';

export const metadata = {
  title: 'Star Engineering Corporation | Civil, HVAC, Cleanroom & Architectural Glass',
  description:
    'Turnkey civil construction, ISO cleanroom HVAC, cold storage sandwich panels, and architectural glass across Bangladesh.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
