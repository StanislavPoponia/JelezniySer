import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  intro?: string;
  /** Кнопка справа зверху. */
  action?: ReactNode;
};

export function PageHeader({ title, intro, action }: PageHeaderProps) {
  return (
    <div className="mb-8 border-b border-line pb-6">
      {/* Кнопка стоїть справа внизу, біля лінії; на вузькому екрані переходить під текст. */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
          {intro && <p className="mt-3 max-w-2xl text-muted">{intro}</p>}
        </div>
        {action && <div className="-mb-3 ml-auto">{action}</div>}
      </div>
    </div>
  );
}
