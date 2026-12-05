import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("guides", "routes/guides.tsx"),
  route("keys", "routes/keys.tsx"),
  route("post-quantum", "routes/post-quantum.tsx"),
  route("ezvpn", "routes/ezvpn.tsx"),
  route("ezvpn/server", "routes/ezvpn-server.tsx"),
  route("ezvpn/site-gateway", "routes/ezvpn-site-gateway.tsx"),
  route("ezvpn/service", "routes/ezvpn-service.tsx"),
  route("ezvpn/cli", "routes/ezvpn-cli.tsx"),
  route("ezvpn/apple", "routes/ezvpn-apple.tsx"),
  route("ezvpn/windows", "routes/ezvpn-windows.tsx"),
  route("ezvpn/android", "routes/ezvpn-android.tsx"),
  route("flextunnel", "routes/flextunnel.tsx"),
  route("flextunnel/cli", "routes/flextunnel-cli.tsx"),
  route("flextunnel/server", "routes/flextunnel-server.tsx"),
  route("flextunnel/config", "routes/flextunnel-config.tsx"),
  route("flextunnel/proxy", "routes/flextunnel-proxy.tsx"),
  route("flextunnel/desktop", "routes/flextunnel-desktop.tsx"),
  route("flextunnel/ios", "routes/flextunnel-ios.tsx"),
  route("flextunnel/android", "routes/flextunnel-android.tsx"),
] satisfies RouteConfig;
