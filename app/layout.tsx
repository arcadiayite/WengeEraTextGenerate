import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const incoming = await headers();
  const host = incoming.get("x-forwarded-host") ?? incoming.get("host") ?? "localhost:3000";
  const protocol = incoming.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const metadataBase = new URL(`${protocol}://${host}`);
  const image = new URL("/og-era.png", metadataBase).toString();

  return {
    metadataBase,
    title: "年代文风生成器",
    description: "生成带有鲜明文革时期词汇、定性方法、排比节奏与动员结构的历史语体文本。",
    openGraph: {
      title: "年代文风生成器",
      description: "不只像史料，更要一读就知道是哪个年代。",
      type: "website",
      images: [{ url: image, width: 1672, height: 941, alt: "年代文风生成器" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "年代文风生成器",
      description: "不只像史料，更要一读就知道是哪个年代。",
      images: [image],
    },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
