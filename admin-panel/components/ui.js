import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Search,
  X,
  CircleAlert,
  LoaderCircle,
  ImageOff,
} from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import Image from "next/image";

export function Button({
  tone = "",
  href,
  className = "",
  type = "button",
  ...props
}) {
  const classes = ["btn", tone, className].join(" ");
  return href ? (
    <Link className={classes} href={href} {...props} />
  ) : (
    <button type={type} className={classes} {...props} />
  );
}

export function Field({ label, children, className = "" }) {
  return (
    <label className={"field " + className}>
      <span>{label}</span>
      {children}
    </label>
  );
}

export function SearchBox({ value, onChange, label }) {
  return (
    <div className="search">
      <Search />
      <input
        type="search"
        value={value}
        placeholder={label}
        aria-label={label}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export function Panel({ title, action, children, className = "" }) {
  return (
    <section className={"panel " + className}>
      {title && (
        <div className="row mb-4">
          <h2>{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Notice({ children, retry }) {
  return (
    <div role="alert" className="notice">
      <CircleAlert />
      <span>{children}</span>
      {retry && <Button onClick={retry}>Повторить</Button>}
    </div>
  );
}

export function Result({ resource, children }) {
  if (resource.error)
    return <Notice retry={resource.retry}>{resource.error}</Notice>;
  if (resource.loading)
    return (
      <p className="empty" role="status">
        <LoaderCircle className="animate-spin" />
        Загрузка…
      </p>
    );
  return children(resource.data);
}

export function Photo({ src, alt = "" }) {
  return src ? (
    <Image
      className="photo"
      src={src}
      unoptimized
      alt={alt}
      width={80}
      height={80}
    />
  ) : (
    <span className="photo grid place-items-center">
      <ImageOff />
    </span>
  );
}

export function Badge({ tone, children }) {
  return (
    <span className="badge" data-tone={tone}>
      {children}
    </span>
  );
}

export function Modal({
  trigger,
  title,
  open,
  onOpenChange,
  busy,
  children,
  small,
}) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!busy) onOpenChange(next);
      }}
    >
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content
          className={"modal stack " + (small ? "compact" : "")}
          aria-describedby={undefined}
        >
          <div className="row">
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close
              className="icon-btn"
              aria-label="Закрыть"
              disabled={busy}
            >
              <X />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function Pager({ page, count, limit, onChange }) {
  const last = Math.ceil(count / limit);
  if (last <= 1) return null;
  return (
    <nav className="row pager" aria-label="Страницы">
      <span>
        {(page - 1) * limit + 1}–{Math.min(page * limit, count)} из {count}
      </span>
      <div className="flex items-center gap-2">
        <Button
          disabled={page === 1}
          aria-label="Предыдущая страница"
          onClick={() => onChange(page - 1)}
        >
          <ArrowLeft />
        </Button>
        <select
          aria-label="Страница"
          value={page}
          onChange={(e) => onChange(Number(e.target.value))}
        >
          {Array.from({ length: last }, (_, i) => (
            <option key={i} value={i + 1}>
              {i + 1} / {last}
            </option>
          ))}
        </select>
        <Button
          disabled={page === last}
          aria-label="Следующая страница"
          onClick={() => onChange(page + 1)}
        >
          <ArrowRight />
        </Button>
      </div>
    </nav>
  );
}
