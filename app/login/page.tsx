import { signIn } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  const { erro } = await searchParams;
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-brand-tanLight bg-white p-8 shadow-sm">
        <div className="mb-6 flex flex-col items-center gap-2">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-brown">
            <img src="/icon.svg" alt="" className="h-10 w-10" />
          </div>
          <h1 className="text-center text-lg font-semibold text-brand-brown">
            Produtos Caseiros do João
          </h1>
          <p className="text-sm text-brand-brown/70">Entrar no sistema</p>
        </div>

        {erro && (
          <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {erro}
          </p>
        )}

        <form action={signIn} className="flex flex-col gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-brand-brown">E-mail</label>
            <input
              type="email"
              name="email"
              required
              className="w-full rounded-lg border border-brand-tanLight px-3 py-2 focus:border-brand-brown focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-brand-brown">Senha</label>
            <input
              type="password"
              name="password"
              required
              className="w-full rounded-lg border border-brand-tanLight px-3 py-2 focus:border-brand-brown focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="mt-2 rounded-lg bg-brand-brown px-4 py-2 font-medium text-white transition hover:bg-brand-brownDark"
          >
            Entrar
          </button>
        </form>
      </div>
    </div>
  );
}
