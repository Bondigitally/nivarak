import { typo } from "@/lib/tokens/typography";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  subtitle: string;
  className?: string;
  titleClassName?: string;
  subtitleClassName?: string;
}

export function PageHeader({
  title,
  subtitle,
  className,
  titleClassName,
  subtitleClassName,
}: PageHeaderProps) {
  return (
    <div className={cn("flex flex-col gap-0.5", className)}>
      <h1 className={cn(typo.headingXl, "leading-[30px]", titleClassName)}>
        {title}
      </h1>
      <p className={cn(typo.bodyM, subtitleClassName)}>{subtitle}</p>
    </div>
  );
}
