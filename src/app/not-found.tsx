import { LogoMark } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main id="main" className="flex min-h-dvh flex-col items-center justify-center gap-5 px-5 text-center">
      <LogoMark className="h-20 w-auto" />
      <h1 className="text-[2rem]">This page is not in the book.</h1>
      <ButtonLink href="/" size="lg">Go home</ButtonLink>
    </main>
  );
}
