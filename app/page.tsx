import Link from "next/link";
import { Clip } from "@/components/clip";
import { DeepEyes } from "@/components/deep-eyes";
import { Mistakes } from "@/components/mistakes";
import { Undo } from "@/components/undo";
import { Water } from "@/components/water";
import { BENCH, CAPS, KERNEL, MISTAKES, REPLAY, SEND } from "@/lib/content";
import { latestTag } from "@/lib/docs";
import { highlightNili, highlightOutput } from "@/lib/highlight";

export const revalidate = 3600;

const MOST = 2.2; // the right end of the benchmark scale, times c
const place = (ratio: number) => `${(ratio / MOST) * 100}%`;
const times = (ratio: number) => `${ratio.toFixed(2)}×`;

export default async function Home() {
  const tag = await latestTag();
  return (
    <div className="home">
      <section className="hero">
        <div className="pitch">
          <h1>Memory safety from a single rule</h1>
          <p>
            A reference only lives for the call it is passed to. That leaves no garbage collector to run and no
            lifetimes to write, just a small language that compiles to fast native code.
          </p>
          <div className="actions">
            <Link className="button" href="/install">Install {tag}</Link>
            <Link className="quiet" href="/book/getting-started">Start with the book</Link>
          </div>
        </div>
        <Water />
      </section>

      <div className="depths">
        <section className="wide">
          <div className="lead">
            <h2>When it fails, it never happened</h2>
            <p>
              Change what you like inside <code>undo</code>. If an error leaves the block, everything it changed goes
              back, also in the functions it called. Send more than Linus has and watch.
            </p>
            <Link className="quiet" href="/play">Change this program and run it</Link>
          </div>
          <Undo lines={SEND.split("\n").map(highlightNili)} />
        </section>

        <section className="wide">
          <div className="lead">
            <h2>It tells you what to do about it</h2>
            <p>The mistakes that corrupt memory stop the build, and the error says how to fix them.</p>
          </div>
          <Mistakes items={MISTAKES.map((m) => ({ ...m, code: highlightNili(m.code), error: highlightOutput(m.error) }))} />
        </section>

        <section className="wide pair">
          <div className="lead">
            <h2>Crash once, debug as often as you need</h2>
            <p>
              A recorded program that panics leaves its arguments, input, files, environment and clock behind. Replay
              runs it on exactly those, on your machine, until you have found it.
            </p>
          </div>
          <pre className="terminal" tabIndex={0}><code dangerouslySetInnerHTML={{ __html: highlightOutput(REPLAY) }} /></pre>
        </section>

        <section className="wide pair flip">
          <div className="lead">
            <h2>Know what a program can touch</h2>
            <p>
              Files, network, other programs, environment, unchecked code: <code>nili caps</code> lists what is within
              reach and the calls that lead there. Deny one, and the check fails as soon as the code can get to it.
            </p>
          </div>
          <pre className="terminal" tabIndex={0}><code dangerouslySetInnerHTML={{ __html: highlightOutput(CAPS) }} /></pre>
        </section>

        <section className="wide">
          <div className="lead">
            <h2>In the same water as C and Rust</h2>
            <p>
              Ten small programs that print the same in all three. The line is C at 1×, and further left is faster.
            </p>
          </div>
          <figure className="bench">
            <div className="legend" aria-hidden="true">
              <span className="dot nili" />Nili<span className="dot rust" />Rust<span className="mark" />C
            </div>
            <table>
              <thead><tr><th scope="col">Program</th><td /><th scope="col">Nili</th><th scope="col">Rust</th></tr></thead>
              <tbody>
                {BENCH.map((b) => (
                  <tr key={b.name}>
                    <th scope="row">{b.name}<small>{b.what}</small></th>
                    <td className="track" aria-hidden="true">
                      <span className="mark" style={{ left: place(1) }} />
                      <span className="dot rust" style={{ left: place(b.rust / b.c) }} />
                      <span className="dot nili" style={{ left: place(b.nili / b.c) }} />
                    </td>
                    <td>{times(b.nili / b.c)}</td>
                    <td>{times(b.rust / b.c)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <figcaption>
              <p>
                Strings, sort and trees beat C because Nili brings its own, and the C versions use what libc has. In
                sum and fib gcc does better than LLVM, which Nili and Rust both use, and Nili also checks every sum for
                overflow.
              </p>
              <p>
                Median times on a Ryzen 5 3600 with Linux, <code>gcc -O2</code>, <code>rustc -C opt-level=3</code> and
                a plain <code>nili build</code> of 0.7.1.{" "}
                <a href="https://github.com/nili-lang/nili/tree/main/bench">Run them yourself</a>.
              </p>
            </figcaption>
          </figure>
        </section>

        <section className="wide pair flip" id="built-with-nili">
          <div className="lead">
            <h2>Built with Nili</h2>
            <p>
              Nili Dive is a game for the terminal. You are a seal, you catch fish, and you have to be back up before
              your air runs out. When a dive goes wrong, one key plays the last four seconds backwards.
            </p>
            <a className="quiet" href="https://github.com/tuna4ll/nilidive">Play Nili Dive</a>
            <p>
              Made something yourself?{" "}
              <a href="https://github.com/nili-lang/nili/issues/new?title=Built+with+Nili">Tell us about it</a>, and it
              can go here too.
            </p>
          </div>
          <Clip src="/nili-dive.mp4" poster="/nili-dive.webp" width={720} height={480}
            label="Nili Dive in a terminal: a white seal dives after fish, time runs backwards for a moment, and it swims back up" />
        </section>

        <section className="wide pair floor">
          <div className="lead">
            <h2>All the way down to the metal</h2>
            <p>
              This is a whole kernel object for x86_64. There is no libc under it, and <code>String</code>,{" "}
              <code>Vec</code> and <code>Map</code> still work once you bring an allocator. The same goes for aarch64
              and riscv64.
            </p>
            <p>
              Raw pointers need <code>ikwid</code>, so the lines that can go wrong are the ones that say so.
            </p>
            <Link className="quiet" href="/docs/freestanding-builds">How freestanding builds work</Link>
          </div>
          <pre className="code" tabIndex={0}><code dangerouslySetInnerHTML={{ __html: highlightNili(KERNEL) }} /></pre>
        </section>

        <section className="wide last">
          <h2>One file, and you can start</h2>
          <p>
            The compiler, formatter, test runner, language server and package fetcher are a single download, written
            in Nili. It links programs by itself.
          </p>
          <div className="actions">
            <Link className="button" href="/install">Install {tag}</Link>
            <Link className="quiet" href="/docs">Read the guide</Link>
          </div>
          <DeepEyes />
        </section>
      </div>
    </div>
  );
}
