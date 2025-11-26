const Loader = ({ size = 6 }) => (
  <span
    className="inline-block rounded-full border-2 border-slate-300 border-t-indigo-600 animate-spin"
    style={{ width: `${size * 4}px`, height: `${size * 4}px` }}
  />
);

export default Loader;



