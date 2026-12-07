export const PRODUCT_NAME = "busy little jobsite";

type WordmarkProps = {
  className?: string;
  /** Header / inline — single line with red “little”. */
  inline?: boolean;
};

export function BrandWordmark({ className = "", inline = true }: WordmarkProps) {
  if (inline) {
    return (
      <span className={className}>
        busy<span className="text-red-600">little</span>jobsite
      </span>
    );
  }

  return (
    <span className={`block leading-[0.85] font-bold tracking-tighter ${className}`}>
      <span className="block">busy</span>
      <span className="block text-red-600">little</span>
      <span className="block whitespace-nowrap">
        jobsite
        <span
          aria-hidden
          className="ml-[0.04em] inline-block size-[0.14em] bg-red-600 motion-safe:animate-blink"
        />
      </span>
    </span>
  );
}

export function isProductBrand(siteName: string): boolean {
  return siteName.toLowerCase().replace(/\s+/g, " ") === PRODUCT_NAME;
}