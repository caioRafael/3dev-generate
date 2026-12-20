import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ScadEditor } from "@/app/_components/scad-editor";
import { ScadSessionProvider } from "@/app/_contexts/scad-session-context";
import { getModel, listModels } from "@/lib/models";

export function generateStaticParams() {
  return listModels().map((model) => ({ model: model.slug }));
}

export default function ModelPage(props: PageProps<"/model/[model]">) {
  return (
    <div className="relative h-dvh w-full overflow-hidden bg-zinc-50 font-sans dark:bg-black">
      <Suspense fallback={<p className="p-6">Carregando modelo...</p>}>
        <ModelPreview params={props.params} />
      </Suspense>
    </div>
  );
}

async function ModelPreview({
  params,
}: {
  params: PageProps<"/model/[model]">["params"];
}) {
  const { model: slug } = await params;
  const model = getModel(slug);
  console.log(model);

  if (!model) {
    notFound();
  }

  return (
    <ScadSessionProvider
      name={model.name}
      code={model.code}
      parameters={model.config.parameters}
    >
      <ScadEditor />
    </ScadSessionProvider>
  );
}
