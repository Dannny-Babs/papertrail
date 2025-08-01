"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to auth immediately
    router.push("/login");
  }, [router]);

  return null; // No content to render
}
