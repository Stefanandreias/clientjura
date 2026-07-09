// app/(site)/rechtstipps/components/ArticleBody.tsx
// Server component. Renders the backend-sanitized article HTML. The HTML is
// already cleaned + transformed server-side (allowlisted tags, h1→h2, heading
// ids for the table of contents), so it is safe to inject here. Editorial
// styling is applied via the scoped `.rt-article` rules in globals.css. No
// client logic.

export function ArticleBody({ html }: { html: string }) {
  return (
    <div
      className="rt-article text-text-primary"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
