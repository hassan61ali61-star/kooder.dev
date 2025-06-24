// frontend/src/routes/_oh.app.served/route.tsx
import React from 'react';
import { Preview } from '#/components/features/preview/Preview';

export function ErrorBoundary() {
  return (
    <div className="w-full h-full border border-red-500 rounded-b-xl flex flex-col items-center justify-center gap-2 bg-red-500/5">
      <h1 className="text-3xl font-bold">Oops! An error occurred!</h1>
      <p>Failed to load the preview component.</p>
    </div>
  );
}

function PreviewRoute() {
  return <Preview />;
}

export default PreviewRoute;