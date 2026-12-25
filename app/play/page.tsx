import type { Metadata } from "next";
import { Playground } from "@/components/playground";

export const metadata: Metadata = {
  title: "Playground",
  description: "Write Nili and run it in your browser. The compiler runs on this page, nothing is sent anywhere.",
};

export default function Play() {
  return (
    <div className="contents play">
      <h1>Playground</h1>
      <p>The whole compiler runs on this page. Nothing you write leaves your browser.</p>
      <Playground />
      <p className="note">
        Programs run slower here than after <code>nili build</code>, most of them 2 to 7 times. There is no network, no{" "}
        <code>asm</code> and only one thread, and files are gone when the program ends.
      </p>
    </div>
  );
}
