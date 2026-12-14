import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { MotoPlaceholder } from "@/components/ui/MotoPlaceholder";
import { Link } from "@/i18n/navigation";
import workshop from "../../../public/images/about-workshop.jpg";

const POINTS = ["restoration", "repair", "diagnostics"] as const;

export async function AboutSection() {
  const t = await getTranslations();

  return (
    // Фото лише за блоком «Про нас», на всю його ширину; затемнене, щоб текст читався.
    <section className="relative isolate overflow-hidden">
      <Image
        src={workshop}
        alt=""
        fill
        sizes="100vw"
        placeholder="blur"
        loading="eager"
        className="-z-20 object-cover"
      />
      {/* Затемнення зліва направо: під текстом темно, праворуч фото видно краще. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/70 lg:bg-transparent lg:bg-linear-to-r lg:from-black lg:via-black/90 lg:via-50% lg:to-black/20" />
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
          {t("home.about.title")}
        </h1>
        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted">
          {t("home.about.text")}
        </p>

        <ul className="mt-6 flex flex-wrap gap-3">
          {POINTS.map((key) => (
            <li key={key}>
              <Link
                href="/repair"
                className="block rounded-full border border-line-strong px-4 py-1.5 text-sm font-semibold transition-colors hover:border-foreground hover:bg-foreground hover:text-background focus-visible:border-foreground focus-visible:bg-foreground focus-visible:text-background motion-reduce:transition-none"
              >
                {t(`home.about.points.${key}`)}
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {POINTS.map((key) => (
            <MotoPlaceholder key={key} label={t("common.placeholderAlt")} />
          ))}
        </div>
      </div>
    </section>
  );
}
