import type { ReactNode } from "react";

interface ReaderLayoutProps {
  navigation: ReactNode;
  content: ReactNode;
  assistant: ReactNode;
}

export function ReaderLayout({
  navigation,
  content,
  assistant,
}: ReaderLayoutProps) {
  return (
    <div className="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)_320px]">
      <div className="xl:order-1">{navigation}</div>
      <main className="min-w-0 xl:order-2">{content}</main>
      <div className="xl:order-3">{assistant}</div>
    </div>
  );
}
