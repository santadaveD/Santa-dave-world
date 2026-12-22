import "./globals.css";
export const metadata = {
  title: "Santa Dave's World | SDTS001",
  description: "Share your Christmas wish and cheer on others.",
  openGraph: { title: "Santa Dave's World", description: "Share your Christmas wish." },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
