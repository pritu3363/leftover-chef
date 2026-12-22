import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/800.css';
import '@fontsource/pacifico/400.css';
import './globals.css';

export const metadata = {
  title: 'Leftover Chef — Cook with what you have',
  description: 'Pick the ingredients in your kitchen and find tasty recipes.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
