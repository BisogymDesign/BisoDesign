import SiteCheckForm from "./SiteCheckForm";

/** Full-width invitation to run the free check, for the top of the service pages. */
export default function SiteCheckStrip({ id, title, text }: { id: string; title: string; text: string }) {
  return (
    <section className="grid items-center gap-6 rounded-3xl border border-white/10 bg-[#0d0b13]/85 p-7 md:p-10 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
      <div>
        <h2 className="font-heading text-2xl font-bold md:text-3xl">{title}</h2>
        <p className="mt-2 text-muted">{text}</p>
      </div>
      <SiteCheckForm id={id} />
    </section>
  );
}
