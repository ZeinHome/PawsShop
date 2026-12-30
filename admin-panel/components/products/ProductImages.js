import { useRef, useState } from "react";
import { X, ImagePlus } from "lucide-react";
import { Button, Notice, Panel, Photo } from "../ui";
import { compressImage } from "@/lib/productForm";

export default function ProductImages({ images, setImages, busy, setBusy }) {
  const [error, setError] = useState("");
  const chooser = useRef(null);
  async function upload(e) {
    const files = Array.from(e.target.files);
    e.target.value = "";
    if (files.length + images.length > 3)
      return setError("Можно выбрать не больше трёх изображений в сумме.");
    setBusy(true);
    setError("");
    try {
      const results = await Promise.all(files.map(compressImage));
      setImages((prev) => [...prev, ...results]);
    } catch {
      setError(
        "Не удалось обработать изображение. Выберите файл JPEG, PNG или WebP.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <Panel
      title="Фотографии"
      action={
        <Button
          disabled={busy || images.length >= 3}
          onClick={() => chooser.current.click()}
        >
          <ImagePlus />
          {busy ? "Обработка…" : "Загрузить"}
        </Button>
      }
    >
      <input
        hidden
        type="file"
        multiple
        accept="image/*"
        ref={chooser}
        onChange={upload}
      />
      <small>До трёх изображений. Первое будет обложкой.</small>
      {error && <Notice>{error}</Notice>}
      {images.length > 0 && (
        <div className="actions mt-4">
          {images.map((image, i) => (
            <div className="flex items-center" key={i}>
              <Photo src={image} alt={"Фото " + (i + 1)} />
              <button
                type="button"
                className="icon-btn danger"
                disabled={busy}
                aria-label={"Убрать фото " + (i + 1)}
                onClick={() => {
                  setError("");
                  setImages(images.filter((_, index) => i !== index));
                }}
              >
                <X />
              </button>
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
}
