import { Container } from "@/components/layout/Container";

export function Footer({ children }: { children: React.ReactNode }) {
  return (
    <footer className="border-t border-border py-8 text-sm text-muted">
      <Container>
        <p>{children}</p>
      </Container>
    </footer>
  );
}
