"use client";

import { Button, ButtonProps } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function BackButton({
  variant = "default",
  keepVisible = false,
}: {
  variant?: ButtonProps["variant"];
  keepVisible?: boolean;
}) {
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => setMounted(true), []);

  const hasHistory = mounted && window.history.length > 1;
  if (!hasHistory && !keepVisible) return null;

  return (
    <Button
      onClick={router.back}
      variant={variant}
      disabled={!hasHistory}
    >
      Go back
    </Button>
  );
}
