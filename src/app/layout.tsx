import type { Metadata } from "next";
import { Archivo, Archivo_Black, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// Archivo: fonte usada no texto normal do site
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
});

// Archivo Black: fonte usada nos títulos
const archivoBlack = Archivo_Black({
  variable: "--font-archivo-black",
  weight: "400",
  subsets: ["latin"],
});

// JetBrains Mono: fonte usada em números e valores (fica alinhado em colunas)
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SmartFarme — Gestão Rural Inteligente",
  description:
    "Controle financeiro da safra e manutenção do maquinário em um só lugar, feito para o produtor rural brasileiro.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${archivo.variable} ${archivoBlack.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-osso text-verde-escuro font-sans">
        {children}
      </body>
    </html>
  );
}
