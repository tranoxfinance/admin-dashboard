import Image from "next/image";

export function AuthCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="w-full max-w-sm">
      <Image
        src="/tranox-logo.svg"
        alt="Tranox"
        width={112}
        height={28}
        className="mb-8 h-7 w-auto lg:hidden"
      />
      <h1 className="font-heading text-2xl font-semibold">{title}</h1>
      {description ? (
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      ) : null}
      <div className="mt-6">{children}</div>
    </div>
  );
}
