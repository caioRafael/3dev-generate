import Link from "next/link";
import { listModels } from "@/lib/models";

export default function Home() {
  const models = listModels();

  return (
    <div className="flex flex-1 flex-col items-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex w-full max-w-xl flex-col gap-6 px-6 py-16">
        <h1 className="text-3xl font-semibold">Modelos</h1>

        {models.length === 0 ? (
          <p className="text-zinc-500">Nenhum modelo em public/models.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {models.map((model) => (
              <li key={model.slug}>
                <Link
                  href={`/model/${model.slug}`}
                  className="block rounded-xl border border-zinc-200 bg-white p-4 transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-600"
                >
                  <span className="text-lg font-medium">{model.name}</span>
                  {model.description ? (
                    <span className="mt-1 block text-sm text-zinc-500">
                      {model.description}
                    </span>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
