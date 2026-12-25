// what the playground starts with
export const EXAMPLES: { name: string; code: string; input?: string }[] = [
  {
    name: "Undo",
    code: `struct Account {
    owner: String,
    balance: int,
}

func take(from: &mut Account, amount: int) -> Result[int, String] {
    if from.balance < amount {
        return Err(f"{from.owner} is short");
    }
    from.balance -= amount;
    return Ok(amount);
}

func send(from: &mut Account, to: &mut Account, amount: int) -> Result[int, String] {
    undo {
        to.balance += amount;
        take(from, amount)?;
    }
    return Ok(amount);
}

func main() {
    mut ada = Account { owner: String.from("ada"), balance: 100 };
    mut linus = Account { owner: String.from("linus"), balance: 5 };

    // ada already has the 50 when take fails, so it goes back
    print(send(&mut linus, &mut ada, 50));
    print("ada", ada.balance, "linus", linus.balance);

    print(send(&mut ada, &mut linus, 30));
    print("ada", ada.balance, "linus", linus.balance);
}
`,
  },
  {
    name: "Hello",
    code: `func main() {
    name = "world";
    print(f"hello, {name}");

    for i in 1..4 {
        print(i, i * i);
    }
}
`,
  },
  {
    name: "A mistake",
    code: `// this one does not build, and the error says what to do about it
func shout(text: String) {
    print(text.to_upper());
}

func main() {
    word = String.from("seal");
    shout(word);
    print(word);
}
`,
  },
  {
    name: "Shapes",
    code: `enum Shape {
    Circle(float),
    Rect(float, float),
    Point,
}

func area(shape: &Shape) -> float {
    return match shape {
        Shape.Circle(r) => 3.14159 * r * r,
        Shape.Rect(w, h) => w * h,
        Shape.Point => 0.0,
    };
}

func main() {
    shapes = Vec.from([Shape.Circle(2.0), Shape.Rect(3.0, 4.5), Shape.Point]);
    mut total = 0.0;
    for shape in shapes {
        print(shape, area(&shape));
        total += area(&shape);
    }
    print(f"together {total:.2}");
}
`,
  },
  {
    name: "Count words",
    code: `// reads the input below, line by line
func main() {
    mut counts: Map[String, int] = Map.new();
    while let Some(line) = read_line() {
        for word in line.words() {
            counts.insert(String.from(word), counts.get(word).unwrap_or(0) + 1);
        }
    }
    mut words = counts.keys();
    words.sort();
    for word in words {
        print(counts[word], word);
    }
}
`,
    input: "the seal dives and the seal comes back\nand then the seal sleeps\n",
  },
];
