import { AppProviders } from "@/App";
import { SiteHeader } from "@/components/SiteHeader";
import { ToastHost } from "@/components/Notifications";
import "./globals.css";

export const metadata = {
  title: "Каталог товаров",
  description: "Интерактивный каталог с фильтрами, корзиной и сравнением",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body className="min-h-screen antialiased">
        <AppProviders>
          <ToastHost />
          <SiteHeader />
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
