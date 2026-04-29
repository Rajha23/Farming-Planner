// ============================================================
// Farming Planner — Graph-Based Crop Rotation
// BFS/DFS for finding optimal rotation cycles
// ============================================================

/**
 * Build Crop Compatibility Graph
 * 
 * Creates an adjacency list representing which crops can
 * follow each other in rotation (based on soil health, 
 * nutrient cycling, and pest management)
 *
 * @param {Array} crops - Array of crop objects
 * @returns {Object} Adjacency list graph
 */
function buildCropGraph(crops) {
  const graph = {};
  const nodes = [];
  const edges = [];

  crops.forEach(crop => {
    graph[crop.id] = {
      crop: crop,
      neighbors: [],
    };
    nodes.push({
      id: crop.id,
      label: crop.name,
      emoji: crop.emoji,
      season: crop.season,
      color: crop.color,
    });
  });

  // Build edges from successor lists
  crops.forEach(crop => {
    if (crop.successors) {
      crop.successors.forEach(successorId => {
        const successor = crops.find(c => c.id === successorId);
        if (successor && graph[successorId]) {
          graph[crop.id].neighbors.push(successorId);
          edges.push({
            from: crop.id,
            to: successorId,
            fromName: crop.name,
            toName: successor.name,
          });
        }
      });
    }
  });

  return { graph, nodes, edges };
}


/**
 * BFS — Find Shortest Rotation Cycle
 * 
 * Starting from a given crop, find the shortest rotation
 * path that cycles back to it (or to a compatible state).
 *
 * @param {Object} graph - Adjacency list graph
 * @param {number} startId - Starting crop ID
 * @param {number} maxSeasons - Maximum seasons to plan
 * @returns {Object} BFS result with path and trace
 */
function bfsCropRotation(graph, startId, maxSeasons) {
  const trace = {
    algorithm: 'BFS (Breadth-First Search)',
    steps: [],
    complexity: `O(V + E)`,
    visited: [],
    queue: [],
  };

  if (!graph[startId]) {
    return {
      path: [],
      trace,
      error: 'Start crop not found in graph',
    };
  }

  const visited = new Set();
  const parent = {};
  const queue = [{ id: startId, depth: 0, path: [startId] }];
  visited.add(startId);
  const allPaths = [];
  let stepCount = 1;

  trace.steps.push({
    step: stepCount++,
    action: 'Initialize BFS',
    detail: `Starting BFS from "${graph[startId].crop.name}". Queue: [${graph[startId].crop.emoji}]`,
    currentNode: startId,
    queue: [startId],
    visited: [startId],
  });

  while (queue.length > 0 && allPaths.length < 5) {
    const current = queue.shift();
    
    if (current.depth >= maxSeasons) continue;

    const neighbors = graph[current.id].neighbors;
    
    trace.steps.push({
      step: stepCount++,
      action: `Explore ${graph[current.id].crop.emoji} ${graph[current.id].crop.name}`,
      detail: `Depth ${current.depth}: Processing "${graph[current.id].crop.name}". Neighbors: ${neighbors.map(n => graph[n]?.crop.emoji + ' ' + graph[n]?.crop.name).join(', ') || 'none'}`,
      currentNode: current.id,
      neighbors: neighbors,
      depth: current.depth,
    });

    for (const neighborId of neighbors) {
      if (!graph[neighborId]) continue;

      const newPath = [...current.path, neighborId];

      // Check if we found a cycle back to start
      if (neighborId === startId && current.depth >= 1) {
        allPaths.push({
          path: newPath,
          length: newPath.length,
          crops: newPath.map(id => graph[id].crop),
          type: 'cycle',
        });

        trace.steps.push({
          step: stepCount++,
          action: 'Cycle Found!',
          detail: `🔄 Found rotation cycle of length ${newPath.length}: ${newPath.map(id => graph[id].crop.emoji).join(' → ')}`,
          path: newPath,
          isCycle: true,
        });
        continue;
      }

      if (!current.path.includes(neighborId) && current.depth < maxSeasons - 1) {
        queue.push({
          id: neighborId,
          depth: current.depth + 1,
          path: newPath,
        });

        trace.steps.push({
          step: stepCount++,
          action: `Enqueue ${graph[neighborId].crop.emoji} ${graph[neighborId].crop.name}`,
          detail: `Added "${graph[neighborId].crop.name}" to queue. Path so far: ${newPath.map(id => graph[id].crop.emoji).join(' → ')}`,
          currentNode: neighborId,
          queue: queue.map(q => q.id),
        });
      }
    }
  }

  // If no cycles found, get the longest paths
  if (allPaths.length === 0) {
    // Do a simple DFS to find longest path
    const longestPath = dfsLongestPath(graph, startId, maxSeasons);
    if (longestPath.length > 1) {
      allPaths.push({
        path: longestPath,
        length: longestPath.length,
        crops: longestPath.map(id => graph[id].crop),
        type: 'path',
      });
    }
  }

  // Select best rotation
  const bestRotation = allPaths.length > 0 
    ? allPaths.reduce((best, p) => {
        const profit = p.crops.reduce((s, c) => s + c.profitPerAcre, 0);
        const bestProfit = best.crops.reduce((s, c) => s + c.profitPerAcre, 0);
        return profit > bestProfit ? p : best;
      })
    : null;

  trace.steps.push({
    step: stepCount,
    action: 'BFS Complete',
    detail: `Found ${allPaths.length} rotation paths. ${bestRotation ? `Best rotation has ${bestRotation.length} crops.` : 'No valid rotations found.'}`,
    totalPaths: allPaths.length,
  });

  return {
    bestRotation,
    allPaths,
    trace,
  };
}


/**
 * DFS — Find All Valid Rotation Paths
 * 
 * Explores all possible crop rotation sequences using
 * depth-first search, tracking soil health benefits.
 *
 * @param {Object} graph - Adjacency list graph
 * @param {number} startId - Starting crop ID
 * @param {number} maxDepth - Maximum depth (seasons)
 * @returns {Object} DFS result with all paths and trace
 */
function dfsCropRotation(graph, startId, maxDepth) {
  const trace = {
    algorithm: 'DFS (Depth-First Search)',
    steps: [],
    complexity: `O(V + E)`,
  };

  if (!graph[startId]) {
    return {
      paths: [],
      trace,
      error: 'Start crop not found in graph',
    };
  }

  const allPaths = [];
  let stepCount = 1;

  trace.steps.push({
    step: stepCount++,
    action: 'Initialize DFS',
    detail: `Starting DFS from "${graph[startId].crop.name}" with max depth ${maxDepth}.`,
    currentNode: startId,
    stack: [startId],
  });

  function dfs(nodeId, path, depth) {
    if (depth >= maxDepth) {
      allPaths.push({
        path: [...path],
        crops: path.map(id => graph[id].crop),
        length: path.length,
        totalProfit: path.reduce((s, id) => s + graph[id].crop.profitPerAcre, 0),
      });

      trace.steps.push({
        step: stepCount++,
        action: 'Path Complete',
        detail: `📍 Found path of length ${path.length}: ${path.map(id => graph[id].crop.emoji).join(' → ')}. Profit: ${formatCurrency(path.reduce((s, id) => s + graph[id].crop.profitPerAcre, 0))}`,
        path: [...path],
        isLeaf: true,
      });
      return;
    }

    const neighbors = graph[nodeId].neighbors;
    
    for (const neighborId of neighbors) {
      if (!graph[neighborId] || path.includes(neighborId)) continue;

      trace.steps.push({
        step: stepCount++,
        action: `Visit ${graph[neighborId].crop.emoji} ${graph[neighborId].crop.name}`,
        detail: `Depth ${depth + 1}: Exploring "${graph[neighborId].crop.name}" from "${graph[nodeId].crop.name}". Stack: ${[...path, neighborId].map(id => graph[id].crop.emoji).join(' → ')}`,
        currentNode: neighborId,
        depth: depth + 1,
      });

      path.push(neighborId);
      dfs(neighborId, path, depth + 1);
      path.pop(); // Backtrack

      trace.steps.push({
        step: stepCount++,
        action: `Backtrack from ${graph[neighborId].crop.emoji}`,
        detail: `⬅️ Backtracking from "${graph[neighborId].crop.name}". Returning to "${graph[nodeId].crop.name}".`,
        currentNode: nodeId,
        backtrack: true,
      });
    }

    // If no valid neighbors and depth > 0, save the path
    if (neighbors.filter(n => graph[n] && !path.includes(n)).length === 0 && path.length > 1) {
      allPaths.push({
        path: [...path],
        crops: path.map(id => graph[id].crop),
        length: path.length,
        totalProfit: path.reduce((s, id) => s + graph[id].crop.profitPerAcre, 0),
      });
    }
  }

  dfs(startId, [startId], 0);

  // Sort paths by total profit
  allPaths.sort((a, b) => b.totalProfit - a.totalProfit);

  // Remove duplicates
  const uniquePaths = [];
  const seen = new Set();
  for (const p of allPaths) {
    const key = p.path.join(',');
    if (!seen.has(key)) {
      seen.add(key);
      uniquePaths.push(p);
    }
  }

  trace.steps.push({
    step: stepCount,
    action: 'DFS Complete',
    detail: `Found ${uniquePaths.length} unique rotation paths. Best profit: ${uniquePaths.length > 0 ? formatCurrency(uniquePaths[0].totalProfit) : 'N/A'}`,
    totalPaths: uniquePaths.length,
  });

  return {
    paths: uniquePaths.slice(0, 10), // Top 10 paths
    bestPath: uniquePaths[0] || null,
    trace,
  };
}


/**
 * Helper: Find longest path via DFS
 */
function dfsLongestPath(graph, startId, maxDepth) {
  let longest = [startId];

  function explore(nodeId, path, depth) {
    if (depth >= maxDepth) {
      if (path.length > longest.length) longest = [...path];
      return;
    }

    const neighbors = graph[nodeId].neighbors;
    let hasValidNeighbor = false;

    for (const nId of neighbors) {
      if (graph[nId] && !path.includes(nId)) {
        hasValidNeighbor = true;
        path.push(nId);
        explore(nId, path, depth + 1);
        path.pop();
      }
    }

    if (!hasValidNeighbor && path.length > longest.length) {
      longest = [...path];
    }
  }

  explore(startId, [startId], 0);
  return longest;
}


/**
 * Calculate Soil Health Score for a rotation path
 * 
 * @param {Array} pathCrops - Array of crops in rotation order
 * @returns {Object} Soil health analysis
 */
function analyzeSoilHealth(pathCrops) {
  let score = 50; // Base score
  const factors = [];

  for (let i = 0; i < pathCrops.length - 1; i++) {
    const current = pathCrops[i];
    const next = pathCrops[i + 1];

    // Season diversity bonus
    if (current.season !== next.season) {
      score += 10;
      factors.push(`✓ Season change (${current.season} → ${next.season}): +10 points`);
    }

    // Legume rotation bonus (nitrogen fixation)
    const legumes = ['Chickpea', 'Lentil', 'Green Gram', 'Soybean', 'Groundnut'];
    if (legumes.some(l => next.name.includes(l))) {
      score += 15;
      factors.push(`✓ Legume "${next.name}" fixes nitrogen: +15 points`);
    }

    // Deep root → shallow root alternation
    const deepRoot = ['Sugarcane', 'Cotton', 'Turmeric'];
    const shallowRoot = ['Rice', 'Wheat', 'Green Gram', 'Onion'];
    if (
      (deepRoot.some(d => current.name.includes(d)) && shallowRoot.some(s => next.name.includes(s))) ||
      (shallowRoot.some(s => current.name.includes(s)) && deepRoot.some(d => next.name.includes(d)))
    ) {
      score += 8;
      factors.push(`✓ Root depth alternation: +8 points`);
    }

    // Water usage variation
    if (Math.abs(current.waterPerDay - next.waterPerDay) > 3000) {
      score += 5;
      factors.push(`✓ Water usage variation: +5 points`);
    }

    // Same family penalty
    if (current.season === next.season && current.soilTypes.some(s => next.soilTypes.includes(s))) {
      // Small penalty for same-soil, same-season crops
      score -= 3;
      factors.push(`✗ Similar soil/season requirements: -3 points`);
    }
  }

  score = Math.max(0, Math.min(100, score));

  let rating;
  if (score >= 80) rating = 'Excellent 🌟';
  else if (score >= 60) rating = 'Good 👍';
  else if (score >= 40) rating = 'Average ⚠️';
  else rating = 'Poor 🔴';

  return {
    score,
    rating,
    factors,
    maxScore: 100,
  };
}
