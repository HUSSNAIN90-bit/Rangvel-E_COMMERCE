import "./globals.css";
import { ProductsProvider } from "./lib/contexts/client/ProductsContext";
import AuthModal from "./ui/auth/AuthModal";
import { Header } from "./ui/layout/Header";
import "nprogress/nprogress.css";
export const metadata = {
  title: "Rangvel",
  icons: {
    icon: "/Logo.png",
  },
};
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen bg-neutral-50">
          <Header />
          <main className="pt-20 lg:pt-20">
            <ProductsProvider>{children}</ProductsProvider>
            <AuthModal />
          </main>
        </div>
      </body>
    </html>
  );
}
