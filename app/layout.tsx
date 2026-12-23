import './globals.css';
export const metadata = {
  title: 'DevForge · Component library',
  description: 'Explore, adapt and save working React examples.',
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
