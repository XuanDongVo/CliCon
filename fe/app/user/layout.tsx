import { CliconHeader } from "@/components/clicon-header";
import { CliconFooter } from "@/components/clicon-footer";
import { AuthProvider } from "@/context/AuthContext";

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <div className="flex flex-col min-h-screen">
        <CliconHeader />
        <main className="flex-1">{children}</main>
        <CliconFooter />
      </div>
    </AuthProvider>
  );
}
