export default function Image({ src, alt, fill, className = '' }: { src: string; alt: string; fill?: boolean; className?: string }) {
  return <img src={src} alt={alt} className={className} style={fill ? { position: 'absolute', inset: 0, width: '100%', height: '100%' } : undefined} />
}
