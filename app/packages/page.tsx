import type { Metadata } from "next";
import { PackageList } from "@/components/packages";
import { packages } from "@/lib/packages";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Packages",
  description: "Libraries for Nili that you can add to a project with one command.",
};

export default async function Packages() {
  const all = (await packages()).map(({ name, about, owner, version }) => ({ name, about, owner, version }));
  return (
    <div className="contents packages">
      <h1>Packages</h1>
      <p>
        Add one to your project with <code>nili add</code> and its name, or get a program with <code>nili install</code>.{" "}
        <a href="https://github.com/nili-lang/packages#add-yours">Publish yours</a>
      </p>
      <PackageList all={all} />
    </div>
  );
}
