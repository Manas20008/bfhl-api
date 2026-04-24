const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

app.post("/bfhl", (req, res) => {
  const input = req.body.data || [];

  let valid = [];
  let invalid = [];
  let duplicates = [];

  let seen = new Set();

  input.forEach((item) => {
    let str = item.trim();

    if (!/^[A-Z]->[A-Z]$/.test(str)) {
      invalid.push(item);
      return;
    }

    let parts = str.split("->");
    let parent = parts[0];
    let child = parts[1];

    if (parent === child) {
      invalid.push(item);
      return;
    }

    if (seen.has(str)) {
      if (!duplicates.includes(str)) {
        duplicates.push(str);
      }
      return;
    }

    seen.add(str);
    valid.push([parent, child]);
  });

  let graph = {};
  let childNodes = new Set();

  valid.forEach(([p, c]) => {
    if (!graph[p]) graph[p] = [];
    if (childNodes.has(c)) return;

    graph[p].push(c);
    childNodes.add(c);
  });

  let nodes = new Set();
  valid.forEach(([p, c]) => {
    nodes.add(p);
    nodes.add(c);
  });

  let roots = [...nodes].filter((n) => !childNodes.has(n));

  function dfs(node, path) {
    if (path.has(node)) return { cycle: true };

    path.add(node);

    let tree = {};
    let depth = 1;

    let children = graph[node] || [];

    for (let ch of children) {
      let res = dfs(ch, new Set(path));

      if (res.cycle) return { cycle: true };

      tree[ch] = res.tree;
      depth = Math.max(depth, 1 + res.depth);
    }

    return { tree, depth };
  }

  let result = [];
  let totalTrees = 0;
  let totalCycles = 0;
  let maxDepth = 0;
  let bestRoot = "";

  roots.forEach((root) => {
    let res = dfs(root, new Set());

    if (res.cycle) {
      totalCycles++;
      result.push({
        root: root,
        tree: {},
        has_cycle: true,
      });
    } else {
      totalTrees++;

      if (
        res.depth > maxDepth ||
        (res.depth === maxDepth && root < bestRoot)
      ) {
        maxDepth = res.depth;
        bestRoot = root;
      }

      result.push({
        root: root,
        tree: { [root]: res.tree },
        depth: res.depth,
      });
    }
  });

  res.json({
    user_id: "manasmahajan_10072005",
    email_id: "mm8323@srmist.edu.in",
    college_roll_number: "RA2311026020270",
    hierarchies: result,
    invalid_entries: invalid,
    duplicate_edges: duplicates,
    summary: {
      total_trees: totalTrees,
      total_cycles: totalCycles,
      largest_tree_root: bestRoot,
    },
  });
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});