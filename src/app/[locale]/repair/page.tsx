import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContactsModal } from "@/components/contacts/ContactsModal";
import { buttonClassName } from "@/components/ui/Button";
import { MotoPlaceholder } from "@/components/ui/MotoPlaceholder";
import { PageBackground } from "@/components/ui/PageBackground";
import { PageHeader } from "@/components/ui/PageHeader";
import repairWorkshop from "../../../../public/images/repair-workshop.jpg";

const SERVICES = ["diagnostics", "repair", "restoration"] as const;

export default async function RepairPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <PageBackground image={repairWorkshop} blur />
      <PageHeader
        title={t("repair.title")}
        intro={t("repair.intro")}
        action={
          <ContactsModal label={t("repair.order")} className={buttonClassName("solid", "h-12! px-7")} />
        }
      />

      <ul className="grid gap-4 md:grid-cols-3">
        {SERVICES.map((key) => (
          <li key={key} className="rounded-lg border border-line bg-black/60 p-5">
            <h2 className="text-lg font-bold">{t(`repair.services.${key}.title`)}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {t(`repair.services.${key}.text`)}
            </p>
          </li>
        ))}
      </ul>

      <div className="mt-10 flex flex-col items-center gap-4">
        <MotoPlaceholder label={t("common.placeholderAlt")} className="w-full max-w-xl" />
        <p className="text-muted">{t("repair.soon")}</p>
      </div>
    </div>
  );
}
