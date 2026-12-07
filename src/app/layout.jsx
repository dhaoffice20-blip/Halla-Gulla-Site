import './header.css';

export const metadata = {
  title: 'Halla Gulla - Explore Pakistan',
  description: 'Explore memorable holidays and comfortable tour experiences with Halla Gulla.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
