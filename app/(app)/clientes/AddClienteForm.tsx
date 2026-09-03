"use client";

import { useRef, useState } from "react";
import { createCustomer } from "./actions";

export default function AddClienteForm() {
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(formData: FormData) {
    await createCustomer(formData);
    formRef.current?.reset();
    setOpen(false);
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="self-start rounded-lg bg-brand-brown px-4 py-2 text-sm font-medium text-white hover:bg-brand-brownDark"
      >
        + Adicionar cliente
      </button>
    );
  }

  return (
    <form
      ref={formRef}
      action={handleSubmit}
      className="flex flex-col gap-2 rounded-xl border border-brand-tanLight bg-white p-4 sm:flex-row sm:items-end sm:flex-wrap"
    >
      <div className="flex-1 basis-40">
        <label className="mb-1 block text-xs font-medium text-brand-brown">Nome</label>
        <input
          name="name"
          required
          autoFocus
          className="w-full rounded-lg border border-brand-tanLight px-3 py-2 text-sm focus:border-brand-brown focus:outline-none"
        />
      </div>
      <div className="flex-1 basis-40">
        <label className="mb-1 block text-xs font-medium text-brand-brown">Endereço</label>
        <input
          name="address"
          className="w-full rounded-lg border border-brand-tanLight px-3 py-2 text-sm focus:border-brand-brown focus:outline-none"
        />
      </div>
      <div className="flex items-center gap-1.5 self-end pb-2">
        <input id="free" name="free" type="checkbox" className="chk" />
        <label htmlFor="free" className="text-xs font-medium text-brand-brown">
          Sem cobrança (conta só na quantidade do dia)
        </label>
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          className="rounded-lg bg-brand-brown px-4 py-2 text-sm font-medium text-white hover:bg-brand-brownDark"
        >
          Salvar
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg border border-brand-tanLight px-4 py-2 text-sm font-medium text-brand-brown hover:bg-brand-cream"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
