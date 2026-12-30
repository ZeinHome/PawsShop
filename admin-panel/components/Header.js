import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function Header({ title, subtitle, back, children }) {
  return (
    <header className="page-heading">
      <div>
        {back && (
          <Link className="back" href={back.href}>
            <ArrowLeft />
            {back.label}
          </Link>
        )}
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children}
    </header>
  );
}
