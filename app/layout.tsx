import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const incoming = await headers();
  const host = incoming.get("x-forwarded-host") ?? incoming.get("host") ?? "localhost:3000";
  const protocol = incoming.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const metadataBase = new URL(`${protocol}://${host}`);
  const image = new URL("/og.png", metadataBase).toString();

  return {
    metadataBase,
    title: "纪事文风生成器",
    description: "将零散材料整理成克制、清晰、带有档案编纂感的纪事文本。",
    openGraph: {
      title: "纪事文风生成器",
      description: "把零散材料，整理成一篇有来路的纪事。",
      type: "website",
      images: [{ url: image, width: 1672, height: 941, alt: "纪事文风生成器" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "纪事文风生成器",
      description: "把零散材料，整理成一篇有来路的纪事。",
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
