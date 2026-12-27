import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

const Searchbar = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') ?? '';
  const [value, setValue] = useState(q);
  const [prevQ, setPrevQ] = useState(q);

  if (q !== prevQ) {
    setPrevQ(q);
    setValue(q);
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();

    const next = value.trim();

    if (!next) {
      navigate('/explore');
      return;
    }

    navigate(`/explore?q=${encodeURIComponent(next)}`);
  };

  return (
    <form onSubmit={onSubmit} className="h-10 flex-1">
      <input
        type="search"
        value={value}
        maxLength={200}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search pins"
        aria-label="Search pins"
        className="h-full w-full border-2 border-primary bg-blue-50 px-3"
      />
    </form>
  );
};

export default Searchbar;
