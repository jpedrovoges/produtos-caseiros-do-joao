import Nav from "./Nav";
import LogoutButton from "./LogoutButton";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-brand-tanLight bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-brown">
              <img src="/icon.svg" alt="" className="h-6 w-6" />
            </div>
            <span className="font-semibold text-brand-brown">Produtos Caseiros do João</span>
          </div>
          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <Nav />
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
