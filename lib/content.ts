// every output here was printed by nili 0.5.0 for the program next to it

export const SEND = `func send(mut self, from: int, to: int, amount: int) -> Result[int, String] {
    undo {
        self.accounts[to].balance += amount;
        self.take(from, amount)?;
    }
    return Ok(amount);
}`;

export const MISTAKES = [
  {
    name: "Used after it moved",
    about: "Every value that owns memory has one owner. Giving it away moves it, so nothing is freed twice.",
    code: `func main() {
    s = String.from("hi");
    t = s;
    print(s, t);
}`,
    error: `moved.nili:4:11: error: use of moved value 's'
 4 |     print(s, t);
   |           ^
   = help: it was moved away before, give it a new value first or lend it with & where it moved`,
  },
  {
    name: "Changed while borrowed",
    about: "References end with the call, so two of them can only clash inside one. The checker never has to look further.",
    code: `struct Point { x: int, y: int }

impl Point {
    func set(mut self, x: &int) { self.x = *x; }
}

func main() {
    mut p = Point { x: 1, y: 2 };
    p.set(&p.x);
}`,
    error: `clash.nili:9:11: error: cannot borrow 'p' as mutable while it is also borrowed
 9 |     p.set(&p.x);
   |           ^
   = help: one call can change 'p' or look at it, not both, copy what it reads into a variable first`,
  },
  {
    name: "Shared between threads",
    about: "Two threads that could touch the same variable don't compile. There is nothing to annotate to get this.",
    code: `import std.thread;

func main() {
    mut total = 0;
    thread.each(1000, func(i: int) {
        total += i;
    });
    print(total);
}`,
    error: `race.nili:6:9: error: this changes 'total', but thread.each runs the function on several threads at once
 6 |         total += i;
   |         ^
   = help: give back what each one works out with thread.map instead, and put it together after`,
  },
  {
    name: "Unchecked by accident",
    about: "C and raw memory only work inside ikwid, short for “I know what I'm doing”. One search finds every such line.",
    code: `extern func getenv(name: str) -> *u8;

func main() {
    home = getenv("HOME");
    print(is_null(home));
}`,
    error: `unchecked.nili:4:12: error: calling extern 'getenv' needs ikwid { } or an ikwid func
 4 |     home = getenv("HOME");
   |            ^
   = help: nili cannot check this, wrap it in ikwid { } once you know it is safe`,
  },
];

export const REPLAY = `$ NILI_RECORD=crash.rec ./scores 7
panic at scores.nili:4:26: index 7 out of bounds for length 3
the inputs are in crash.rec, nili replay crash.rec <file> runs the program on them again

$ nili replay crash.rec scores.nili
panic at scores.nili:4:26: index 7 out of bounds for length 3`;

export const CAPS = `$ nili caps --deny network app.nili
app.nili reaches outside the program through
  files        main -> read_file, app.nili:11:13
  network      main -> fetch -> http.get, app.nili:4:16  DENIED
and no programs, environment, unchecked
1 of them denied`;

export const KERNEL = `VGA: uint = 0xb8000;

ikwid func panic(message: str) {
    show(message, 0x4f);
}

ikwid func show(text: str, color: u16) {
    screen: *u16 = ptr_from(VGA);
    bytes = text.bytes();
    for i in 0..len(bytes) {
        screen.offset(i).write(color << 8 | u16(bytes[i]));
    }
}

extern func kmain() {
    mut names: Vec[String] = Vec.new();
    names.push(String.from("nili"));
    show(f"hello from {names[0]}", 0x1f);
}`;

// median milliseconds of bench/run.py: ryzen 5 3600, linux, gcc -O2, rustc -C opt-level=3, nili build
export const BENCH: { name: string; what: string; nili: number; c: number; rust: number }[] = [
  { name: "sort", what: "sorting numbers", nili: 63.9, c: 224.1, rust: 58.4 },
  { name: "trees", what: "many small allocations", nili: 495.8, c: 1622.8, rust: 1853.1 },
  { name: "strings", what: "building text", nili: 90.1, c: 230.8, rust: 94.6 },
  { name: "nbody", what: "moving planets", nili: 229.2, c: 347.4, rust: 238.9 },
  { name: "matmul", what: "multiplying matrices", nili: 29.0, c: 33.4, rust: 30.8 },
  { name: "push", what: "growing a list", nili: 81.8, c: 82.8, rust: 107.1 },
  { name: "map", what: "a hash map", nili: 162.8, c: 159.2, rust: 195.4 },
  { name: "sieve", what: "finding primes", nili: 86.4, c: 75.1, rust: 72.9 },
  { name: "sum", what: "adding up a list", nili: 94.1, c: 59.5, rust: 85.8 },
  { name: "fib", what: "calling itself", nili: 27.3, c: 13.9, rust: 25.9 },
];
