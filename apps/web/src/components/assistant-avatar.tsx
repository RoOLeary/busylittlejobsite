import Image from "next/image";

const sizes = { sm: 28, md: 36, lg: 44 } as const;

export function AssistantAvatar({
  size = "md",
  className = "",
}: {
  size?: keyof typeof sizes;
  className?: string;
}) {
  const px = sizes[size];
  return (
    <span
      className={`relative inline-flex shrink-0 overflow-hidden rounded-full border-2 border-black bg-white ${className}`}
      style={{ width: px, height: px }}
      aria-hidden
    >
      <Image
        src="/icon.jpg"
        alt=""
        width={px}
        height={px}
        className="h-full w-full object-cover"
      />
    </span>
  );
}