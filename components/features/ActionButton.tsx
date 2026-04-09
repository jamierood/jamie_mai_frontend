"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface ActionButtonProps {
  action: () => Promise<Response>;
  label: string;
  loadingLabel?: string;
  successLabel?: string;
  className?: string;
  variant?: "primary" | "secondary" | "danger";
  onSuccess?: (data: unknown) => void;
}

export default function ActionButton({
  action,
  label,
  loadingLabel,
  successLabel = "Done!",
  className = "",
  variant = "primary",
  onSuccess,
}: ActionButtonProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const variantStyles = {
    primary: "bg-blue-600 text-white hover:bg-blue-700",
    secondary: "bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300",
    danger: "bg-red-600 text-white hover:bg-red-700",
  };

  const successStyles = "bg-green-600 text-white";

  const handleClick = async () => {
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await action();
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Action failed");
      }

      onSuccess?.(data);

      // Show success flash briefly, then refresh
      setSuccess(true);
      setTimeout(() => {
        router.refresh();
      }, 800);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="inline-flex flex-col">
      <button
        onClick={handleClick}
        disabled={loading || success}
        className={`
          px-4 py-2 rounded-lg text-sm font-medium transition-colors
          disabled:cursor-not-allowed
          ${success ? successStyles : variantStyles[variant]}
          ${loading ? "opacity-50" : ""}
          ${className}
        `}
      >
        {success
          ? successLabel
          : loading
            ? (loadingLabel ?? "Processing...")
            : label}
      </button>
      {error && (
        <p className="mt-1 text-xs text-red-600">{error}</p>
      )}
    </div>
  );
}
