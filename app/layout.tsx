import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Grano Café — Un buen día empieza con algo rico",
  description: "Menú de especialidad y club de fidelización de Grano Café, La Paz.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="es"><body>{children}</body></html>;
}
