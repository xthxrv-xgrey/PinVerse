import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router';

import { useCreatePin } from '@/features/pins/hooks/usePinMutations';
import { getErrorMessage } from '@/lib/api-error';

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const CreatePin = () => {
  const navigate = useNavigate();
  const createPin = useCreatePin();

  const [title, setTitle] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const previewRef = useRef<string | null>(null);

  const updatePreview = (file: File | null) => {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = null;
    }

    const nextUrl = file ? URL.createObjectURL(file) : null;
    previewRef.current = nextUrl;
    setPreview(nextUrl);
  };

  useEffect(() => {
    return () => {
      if (previewRef.current) {
        URL.revokeObjectURL(previewRef.current);
      }
    };
  }, []);

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setFormError(null);

    if (!file) {
      setImage(null);
      updatePreview(null);
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      event.target.value = '';
      setImage(null);
      updatePreview(null);
      setFormError('Use a JPG, PNG, or WebP image.');
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      event.target.value = '';
      setImage(null);
      updatePreview(null);
      setFormError('Image must be 10 MB or smaller.');
      return;
    }

    setImage(file);
    updatePreview(file);
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const trimmedTitle = title.trim();

    if (!image) {
      setFormError('Choose an image.');
      return;
    }

    if (trimmedTitle.length > 100) {
      setFormError('Title must be 100 characters or less.');
      return;
    }

    try {
      const pin = await createPin.mutateAsync({
        image,
        title: trimmedTitle || undefined,
      });
      navigate(`/pin/${pin._id}`);
    } catch (error) {
      setFormError(getErrorMessage(error, 'Could not create the pin.'));
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="text-2xl font-bold">Create a pin</h1>

      <form onSubmit={(event) => void onSubmit(event)} className="mt-6 space-y-5">
        <div>
          <label htmlFor="pin-image" className="text-sm text-gray-500">
            Image
          </label>
          <input
            id="pin-image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={onFileChange}
            className="mt-1 block w-full text-sm"
          />
        </div>

        {preview && (
          <img src={preview} alt="Preview" className="max-h-96 w-full rounded-2xl object-contain" />
        )}

        <div>
          <label htmlFor="pin-title" className="text-sm text-gray-500">
            Title
          </label>
          <input
            id="pin-title"
            type="text"
            value={title}
            maxLength={100}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Optional"
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>

        {formError && <p className="text-red-500">{formError}</p>}

        <button
          type="submit"
          disabled={createPin.isPending}
          className="rounded-lg bg-black px-5 py-2 text-white hover:bg-gray-800 disabled:opacity-60"
        >
          {createPin.isPending ? 'Uploading...' : 'Publish'}
        </button>
      </form>
    </div>
  );
};

export default CreatePin;
