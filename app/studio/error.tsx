'use client';

export default function StudioError({ reset }: { reset: () => void }) {
  return (
    <main className="prose section-pad">
      <h1>Workspace unavailable.</h1>
      <p>
        We couldn’t load your records. Please retry. If this is a new installation,
        complete database setup in the deployment guide.
      </p>
      <button className="button" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
