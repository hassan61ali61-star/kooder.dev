interface BrowserSnapshotProps {
  src: string;
}

export function BrowserSnapshot({ src }: BrowserSnapshotProps) {
  return (
    <div className="w-full h-full bg-black">
      <img
        src={src}
        style={{ 
          width: "100%", 
          height: "100%",
          objectFit: "contain",
          display: "block"
        }}
        alt="Browser Screenshot"
      />
    </div>
  );
}