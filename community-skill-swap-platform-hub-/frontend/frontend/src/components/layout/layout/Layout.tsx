import type { ReactNode } from "react";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { MotionBackground } from "../../background/MotionBackground";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="app">
      <MotionBackground variant="vivid" particleCount={26} />
      <Header />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
