// frontend/src/components/features/browser/browser-snapshot.tsx
interface BrowserSnapshotProps {
  src: string;
}

export function BrowserSnapshot({ src }: BrowserSnapshotProps) {
  return (
    <div className="w-full h-full flex items-center justify-center p-4">
      <div className="w-full max-w-full rounded-lg overflow-hidden shadow-2xl border border-border">
        <img
          src={src}
          style={{ objectFit: "contain", width: "100%", height: "auto" }}
          className="block"
          alt="Browser Screenshot"
        />
      </div>
    </div>
  );
}