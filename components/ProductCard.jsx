function hashHue(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h % 360;
}

export default function ProductCard({ name = '' }) {
  const letter = (name || '').trim()[0] || '·';
  return (
    <div className="prod" style={{ '--h': hashHue(name) }}>
      <div className="prod-initial">{letter}</div>
    </div>
  );
}
