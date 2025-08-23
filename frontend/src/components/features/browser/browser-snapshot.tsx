interface BrowserSnapshotProps {
  src: string;
}

export function BrowserSnapshot({ src }: BrowserSnapshotProps) {
  return (
    <div 
      className="w-full h-full"
      style={{ 
        backgroundImage: `url(${src})`,
        backgroundSize: 'contain',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundColor: '#000000'
      }}
    />
  );
}