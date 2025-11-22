import * as fs from 'fs';
import * as yaml from 'js-yaml';
import {EquationSystem, parse} from './parser';
import util from 'util';

const filePath = 'equation.yaml';

const eq = parse(filePath);

interface WalkedItem {
  current_produce_recipee?: string;
  walked_out: boolean;
}

interface Graph {}
interface MyError {
  msg: string;
}

type Result = Graph | string;

function constructGraph(eq: EquationSystem, walked_items: Map<string, WalkedItem>, item_name: string): MyError | undefined {
  if (!(item_name in eq.items)) {
    return { msg: `Can't find ${item_name} in recipees` };
  }
  const item = eq.items[item_name];
  if (!(item_name in walked_items)) {
    walked_items.set(item_name, {
      walked_out: false
    })
  }
  const walked_item = walked_items.get(item_name)!;
  if (walked_item.walked_out) {
    return;
  }
  // if ()

  // if (item)

  return { msg: "unimplemented" };
}


console.log(util.inspect(eq, {showHidden: false, depth: null, colors: true}))
