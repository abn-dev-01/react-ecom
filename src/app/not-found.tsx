import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { buttonClasses } from "@/components/ui/button-classes";

export default function NotFound() {
  return (
    <main>
      <Container className="py-16 text-center">
        <h1 className="text-xl font-semibold">Page not found</h1>
        <p className="mt-2 text-sm text-muted">
          The address may be wrong, or the page may have moved.
        </p>
        <Link href="/" className={buttonClasses({ className: "mt-6" })}>
          Go to the dashboard
        </Link>
      </Container>
    </main>
  );
}
