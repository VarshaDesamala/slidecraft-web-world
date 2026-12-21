const team = ["SK Rizwana", "D. Varsha", "B. Ashritha", "B. Anushka"];

export function SiteFooter() {
  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-2">
        <div>
          <p className="font-display text-lg font-bold">Entrepreneur360</p>
          <p className="mt-2 max-w-md text-sm opacity-80">
            Estimated eligibility is shown separately from actual loan approval. Scores, costs and
            scheme matches are planning estimates; banks and scheme offices make the final decision.
          </p>
        </div>
        <div>
          <p className="eyebrow text-primary">Final year project by</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {team.map((name) => (
              <li
                key={name}
                className="rounded-full bg-primary px-3 py-1 text-sm font-semibold text-primary-foreground"
              >
                {name}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm opacity-80">
            Business Management · FinTech · Full Stack Development · Data Analytics
          </p>
        </div>
      </div>
    </footer>
  );
}
