/** Address box that hands over to /free-website-check, which runs the check straight away. Works without JavaScript. */
export default function SiteCheckForm({ id, cta = "Check my website" }: { id: string; cta?: string }) {
  return (
    <form action="/free-website-check" method="get">
      <label htmlFor={id} className="sr-only">
        Your website address
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id={id}
          name="url"
          type="text"
          inputMode="url"
          autoComplete="url"
          autoCapitalize="none"
          spellCheck={false}
          required
          placeholder="yourbusiness.co.uk"
          className="field min-w-0 flex-1 !rounded-full !border-white/25 !px-6 !py-3.5 !text-base"
        />
        <button type="submit" className="btn-primary whitespace-nowrap !py-3.5">
          {cta}
        </button>
      </div>
    </form>
  );
}
