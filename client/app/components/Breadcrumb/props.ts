export interface BreadcrumbItem {
  etiqueta: string;
  to?: string;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
}
