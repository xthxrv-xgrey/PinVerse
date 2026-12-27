import { Link } from 'react-router';

const NotFound = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <Link to="/" className="rounded-lg bg-black px-5 py-2 text-white hover:bg-gray-800">
        Back home
      </Link>
    </div>
  );
};

export default NotFound;
