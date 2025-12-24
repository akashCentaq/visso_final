"use client";

import { usePathname } from "next/navigation";

export default function HideOnRoutes({
  children,
  hide = [],
}: {
  children: React.ReactNode;
  hide?: string[];
}) {
  const pathname = usePathname();

  if (hide.includes(pathname)) return null;

  return <>{children}</>;
}
