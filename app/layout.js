import './globals.css';

export const metadata = {
  title: 'The Black Swan Index',
  description: 'Can you tell a crisis from a false alarm? An interactive exploration of black swan events, market panic, and the cost of fear.',
  openGraph: {
    title: 'The Black Swan Index',
    description: 'Can you tell a crisis from a false alarm? Nine events. Your instincts. The cost of being wrong.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The Black Swan Index',
    description: 'Can you tell a crisis from a false alarm?',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
