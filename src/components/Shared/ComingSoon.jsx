import PageHeader from "./PageHeader";

/* shown for a page that is not built yet. Replace its <Route> in Routing.jsx when the page is ready. */
export default function ComingSoon({ name }) {
  return (
    <>
      <PageHeader title={name} subtitle="This page is coming soon." />
      <div className="state">Coming soon</div>
    </>
  );
}
