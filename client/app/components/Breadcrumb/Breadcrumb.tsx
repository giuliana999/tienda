import { Link } from "react-router";
import type { BreadcrumbProps } from "./props";

export function Breadcrumb({ items }: BreadcrumbProps) {
  const ultimo = items.length - 1;

  return (
    <nav aria-label="breadcrumb" className="mb-4">
      <ol className="breadcrumb justify-content-center">
        {items.map((item, index) =>
          item.to && index !== ultimo ? (
            <li className="breadcrumb-item" key={item.etiqueta}>
              <Link to={item.to} className="text-secondary text-decoration-none">
                {item.etiqueta}
              </Link>
            </li>
          ) : (
            <li
              className="breadcrumb-item active text-light"
              key={item.etiqueta}
              aria-current="page"
            >
              {item.etiqueta}
            </li>
          )
        )}
      </ol>
    </nav>
  );
}
