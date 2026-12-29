import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { ProfileForm } from "@/components/settings/ProfileForm";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <Container className="py-10">
      <h1 className="mb-2 text-2xl font-semibold">Settings</h1>
      <p className="mb-8 text-sm text-muted">Saved in this browser only.</p>
      <ProfileForm />
    </Container>
  );
}
