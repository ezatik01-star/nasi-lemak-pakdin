"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleMenuAvailabilityAction } from "@/actions/menu";
import { Loader2 } from "lucide-react";

interface AvailabilityToggleButtonProps {
  id: number;
  isAvailable: boolean;
}

export default function AvailabilityToggleButton({
  id,
  isAvailable,
}: AvailabilityToggleButtonProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleToggle = () => {
    startTransition(async () => {
      const res = await toggleMenuAvailabilityAction(id, !isAvailable);
      if (res.success) {
        router.refresh();
      } else {
        alert(res.error || "Failed to update availability");
      }
    });
  };

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={handleToggle}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors disabled:opacity-50 ${
        isAvailable
          ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
          : "bg-red-50 text-red-700 hover:bg-red-100 border border-red-200"
      }`}
      title="Click to toggle availability"
    >
      {isPending && <Loader2 className="w-3 h-3 animate-spin" />}
      <span>{isAvailable ? "Available" : "Sold Out"}</span>
    </button>
  );
}
