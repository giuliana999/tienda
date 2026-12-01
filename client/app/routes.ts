import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("categorias/:slug", "routes/categoria.tsx"),
  route("productos/:id", "routes/producto.tsx"),
  route("carrito", "routes/carrito.tsx"),
  route("ayuda", "routes/ayuda.tsx"),
  route("nosotros", "routes/nosotros.tsx"),
  route("adminpage", "routes/adminpage.tsx"),
] satisfies RouteConfig;
