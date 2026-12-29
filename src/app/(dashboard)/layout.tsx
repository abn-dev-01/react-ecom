import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";

const links = [
  { href: "/", label: "Overview" },
  { href: "/tasks", label: "Tasks" },
  { href: "/settings", label: "Settings" },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header brand="Taskboard" links={links} />
      <main className="flex-1">{children}</main>
      <Footer>Taskboard</Footer>
    </>
  );
}
