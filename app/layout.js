import './globals.css';

export const metadata = {
  title: 'Befree SaaS',
  description: 'Next.js + Sequelize + JWT starter',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
