// ============================================================
// Farming Planner — 0/1 Knapsack & Fractional Knapsack
// Dynamic Programming for optimal crop selection
// ============================================================

/**
 * 0/1 Knapsack Problem — Crop Selection Optimizer
 * 
 * Given a set of crops with land requirements and expected profits,
 * select the combination that maximizes total profit within
 * the available land area.
 *
 * @param {Array} crops - Array of crop objects
 * @param {number} maxLand - Available land in acres (capacity)
 * @param {number} maxBudget - Available budget in ₹
 * @param {number} maxWater - Available water (liters/day)
 * @returns {Object} Result with selected crops, total profit, and DP trace
 */
function knapsackCropSelector(crops, maxLand, maxBudget, maxWater) {
  const n = crops.length;
  // We discretize land into 0.5-acre units for practical DP
  const landUnits = Math.floor(maxLand * 2); // 0.5 acre = 1 unit
  
  const trace = {
    algorithm: '0/1 Knapsack (Dynamic Programming)',
    steps: [],
    dpTable: [],
    complexity: `O(n × W) = O(${n} × ${landUnits}) = O(${n * landUnits})`,
  };

  // Initialize DP table: dp[i][w] = max profit using crops 0..i-1 with w land units
  const dp = Array(n + 1).fill(null).map(() => Array(landUnits + 1).fill(0));
  
  trace.steps.push({
    step: 1,
    action: 'Initialize',
    detail: `Created DP table of size (${n + 1}) × (${landUnits + 1}). All values initialized to 0.`,
    highlight: null,
  });

  // Fill DP table
  for (let i = 1; i <= n; i++) {
    const crop = crops[i - 1];
    const cropLandUnits = Math.ceil(1 * 2); // Each crop needs minimum 1 acre = 2 units
    const cropProfit = crop.profitPerAcre;
    const cropCost = crop.costPerAcre;
    const cropWater = crop.waterPerDay;

    for (let w = 0; w <= landUnits; w++) {
      // Check if this crop fits within ALL constraints
      const landFits = w >= cropLandUnits;
      const budgetFits = cropCost <= maxBudget;
      const waterFits = cropWater <= maxWater;

      if (landFits && budgetFits && waterFits && cropProfit > 0) {
        // Either include or exclude this crop
        const excludeProfit = dp[i - 1][w];
        const includeProfit = dp[i - 1][w - cropLandUnits] + cropProfit;
        dp[i][w] = Math.max(excludeProfit, includeProfit);
      } else {
        dp[i][w] = dp[i - 1][w];
      }
    }

    trace.steps.push({
      step: i + 1,
      action: `Process Crop ${i}`,
      detail: `Evaluating "${crop.name}" — Land: 1 acre, Cost: ${formatCurrency(cropCost)}, Profit: ${formatCurrency(cropProfit)}. ${cropProfit > 0 ? 'Profitable ✓' : 'Not profitable ✗'}`,
      cropId: crop.id,
      included: dp[i][landUnits] > dp[i - 1][landUnits],
    });
  }

  // Backtrack to find selected crops
  const selectedCrops = [];
  let remainingLand = landUnits;
  let remainingBudget = maxBudget;
  let remainingWater = maxWater;

  for (let i = n; i > 0; i--) {
    if (dp[i][remainingLand] !== dp[i - 1][remainingLand]) {
      const crop = crops[i - 1];
      selectedCrops.push({
        ...crop,
        allocatedAcres: 1,
        expectedProfit: crop.profitPerAcre,
        expectedYield: crop.yieldPerAcre,
      });
      remainingLand -= Math.ceil(1 * 2);
      remainingBudget -= crop.costPerAcre;
      remainingWater -= crop.waterPerDay;
    }
  }

  trace.steps.push({
    step: n + 2,
    action: 'Backtrack',
    detail: `Traced back through DP table to find ${selectedCrops.length} selected crops.`,
    selectedIds: selectedCrops.map(c => c.id),
  });

  // Store a simplified DP table for visualization (last 10 crops × last 10 units)
  const visRows = Math.min(n + 1, 12);
  const visCols = Math.min(landUnits + 1, 14);
  for (let i = 0; i < visRows; i++) {
    const row = [];
    for (let w = 0; w < visCols; w++) {
      row.push(dp[i][w]);
    }
    trace.dpTable.push(row);
  }
  trace.dpCropLabels = ['∅', ...crops.slice(0, visRows - 1).map(c => c.emoji + ' ' + c.name.split(' ')[0])];
  trace.dpLandLabels = Array.from({ length: visCols }, (_, i) => (i * 0.5).toFixed(1));

  const totalProfit = selectedCrops.reduce((sum, c) => sum + c.expectedProfit, 0);
  const totalYield = selectedCrops.reduce((sum, c) => sum + c.expectedYield, 0);
  const totalCost = selectedCrops.reduce((sum, c) => sum + c.costPerAcre, 0);
  const totalLand = selectedCrops.length; // 1 acre each

  return {
    selectedCrops: selectedCrops.reverse(),
    totalProfit,
    totalYield,
    totalCost,
    totalLand,
    remainingLand: maxLand - totalLand,
    remainingBudget: maxBudget - totalCost,
    maxProfit: dp[n][landUnits],
    trace,
  };
}


/**
 * Fractional Knapsack — Greedy Land Allocation
 * 
 * When land can be divided among crops, allocate fractional
 * acres to maximize total profit using greedy approach.
 *
 * @param {Array} crops - Array of crop objects
 * @param {number} maxLand - Available land in acres
 * @param {number} maxBudget - Available budget in ₹
 * @returns {Object} Result with allocations and trace
 */
function fractionalKnapsack(crops, maxLand, maxBudget) {
  const trace = {
    algorithm: 'Fractional Knapsack (Greedy)',
    steps: [],
    complexity: `O(n log n) = O(${crops.length} log ${crops.length}) = O(${Math.ceil(crops.length * Math.log2(crops.length))})`,
  };

  // Filter profitable crops and sort by profit ratio (profit per acre / cost per acre)
  const profitableCrops = crops
    .filter(c => c.profitPerAcre > 0)
    .map(c => ({
      ...c,
      profitDensity: c.profitPerAcre, // profit per 1 acre
    }))
    .sort((a, b) => b.profitDensity - a.profitDensity);

  trace.steps.push({
    step: 1,
    action: 'Sort by Profit Density',
    detail: `Sorted ${profitableCrops.length} profitable crops by profit-per-acre in descending order.`,
    sortedOrder: profitableCrops.map(c => `${c.emoji} ${c.name}: ${formatCurrency(c.profitDensity)}/acre`),
  });

  let remainingLand = maxLand;
  let remainingBudget = maxBudget;
  const allocations = [];
  let totalProfit = 0;
  let stepCount = 2;

  for (const crop of profitableCrops) {
    if (remainingLand <= 0 || remainingBudget <= 0) break;

    // How much land can we allocate to this crop?
    const maxByLand = remainingLand;
    const maxByBudget = remainingBudget / crop.costPerAcre;
    const allocated = Math.min(maxByLand, maxByBudget, 5); // Cap at 5 acres per crop

    if (allocated > 0.1) { // Minimum 0.1 acre allocation
      const fraction = allocated;
      const profit = crop.profitPerAcre * fraction;
      const cost = crop.costPerAcre * fraction;
      const yieldAmt = crop.yieldPerAcre * fraction;

      allocations.push({
        ...crop,
        allocatedAcres: Math.round(fraction * 100) / 100,
        expectedProfit: Math.round(profit),
        expectedYield: Math.round(yieldAmt),
        totalCost: Math.round(cost),
        isFractional: fraction < 1,
      });

      totalProfit += profit;
      remainingLand -= fraction;
      remainingBudget -= cost;

      trace.steps.push({
        step: stepCount++,
        action: `Allocate ${crop.name}`,
        detail: `Greedy pick: ${fraction.toFixed(2)} acres → Profit: ${formatCurrency(Math.round(profit))}. Remaining land: ${remainingLand.toFixed(2)} acres.`,
        cropId: crop.id,
        fraction: fraction,
      });
    }
  }

  trace.steps.push({
    step: stepCount,
    action: 'Complete',
    detail: `Allocated ${(maxLand - remainingLand).toFixed(2)} of ${maxLand} acres. Total profit: ${formatCurrency(Math.round(totalProfit))}.`,
  });

  return {
    allocations,
    totalProfit: Math.round(totalProfit),
    totalYield: allocations.reduce((s, a) => s + a.expectedYield, 0),
    totalCost: allocations.reduce((s, a) => s + a.totalCost, 0),
    landUsed: Math.round((maxLand - remainingLand) * 100) / 100,
    landRemaining: Math.round(remainingLand * 100) / 100,
    trace,
  };
}
