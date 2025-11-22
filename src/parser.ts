import * as fs from "fs";
import * as yaml from "js-yaml";

interface RecipeeSimple extends Record<string, number> {}

interface RecipeeComplex {
  output: Record<string, number>;
  input: Record<string, number>;
  speed?: number;
  productivity?: number;
}

interface Data {
  params: string[];
  target: Record<string, number>;
  recipees: Record<string, RecipeeSimple | RecipeeComplex>;
}

export interface Recipee {
  name: string;
  out: Record<string, number>;
  in: Record<string, number>;
  // productivity: number;
  // speed: number;
}

export interface Item {
  name: string;
  used_in: string[];
  produced_in: string[];
}

export interface EquationSystem {
  params: string[];
  target: {
    item: string;
    count: number;
  };
  recipees: { [name: string]: Recipee };
  items: { [name: string]: Item };
}

function mapRecord<T, U>(
  record: Record<string, T>,
  fn: (key: string, value: T) => U,
): Record<string, U> {
  return Object.fromEntries(
    Object.entries(record).map(([key, value]) => [key, fn(key, value)]),
  ) as Record<string, U>;
}

export function parse(path: fs.PathOrFileDescriptor): EquationSystem {
  const raw_data = fs.readFileSync(path, "utf8");
  const data = yaml.load(raw_data) as Data;

  const recipees: Record<string, Recipee> = mapRecord(
    data.recipees,
    (recipee_name, recipee) => {
      if (recipee.output) {
        const r = recipee as RecipeeComplex;
        return {
          in: r.input,
          out: r.output,
          name: recipee_name,
        };
      } else {
        const r = recipee as RecipeeSimple;
        return {
          in: r,
          out: {
            recipee_name: 1,
          },
          name: recipee_name,
        };
      }
    },
  );
  var items: Record<string, Item> = {};
  for (const recipee_name in recipees) {
    const r = recipees[recipee_name];
    for (const item_name in r.in) {
      const item_count = r.in[item_name];
      if (!(item_name in items)) {
        items[item_name] = {
          name: item_name,
          used_in: [],
          produced_in: [],
        };
      }
      items[item_name].used_in.push(recipee_name);
    }
    for (const item_name in r.out) {
      const item_count = r.out[item_name];
      if (!(item_name in items)) {
        items[item_name] = {
          name: item_name,
          used_in: [],
          produced_in: [],
        };
      }
      items[item_name].produced_in.push(recipee_name);
    }
  }
  if (data.target.size > 1) {
    throw `Currently unsupported amount of targets (should be 1): ${data.target.size}`;
  }
  if (data.target.size === 0) {
    throw `There should be at least 1 target`;
  }
  var target_name: string;
  var target_count: number;
  for (const key in data.target) {
    target_name = key;
    target_count = data.target[key];
  }

  const eq: EquationSystem = {
    params: data.params,
    recipees: recipees,
    items: items,
    target: {
      item: target_name!,
      count: target_count!,
    },
  };

  return eq;
}
