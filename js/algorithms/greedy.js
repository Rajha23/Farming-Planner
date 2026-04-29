// ============================================================
// Farming Planner — Greedy Scheduling Algorithm
// Activity Selection for seasonal crop planning
// ============================================================

/**
 * Activity Selection — Season Scheduler
 * 
 * Given multiple crops with planting/harvest time windows,
 * select the maximum number of non-overlapping crops
 * that can be grown in a year on a single plot.
 *
 * @param {Array} crops - Array of crop objects
 * @param {number} numPlots - Number of available plots
 * @returns {Object} Result with scheduled crops and Gantt data
 */
function greedySeasonScheduler(crops, numPlots) {
  const trace = {
    algorithm: 'Activity Selection (Greedy)',
    steps: [],
    complexity: `O(n log n) = O(${crops.length} log ${crops.length})`,
  };

  // Define season start dates (day of year)
  const seasonDates = {
    [SEASONS.KHARIF]: { start: 152, name: 'Jun' },   // June 1
    [SEASONS.RABI]: { start: 305, name: 'Nov' },      // November 1
    [SEASONS.ZAID]: { start: 60, name: 'Mar' },       // March 1
  };

  // Create activities with start and end times
  const activities = crops.map(crop => {
    const seasonInfo = seasonDates[crop.season];
    let start = seasonInfo.start;
    let end = start + crop.growingDays;
    // Wrap around year
    if (end > 365) end = end - 365;

    return {
      ...crop,
      startDay: start,
      endDay: start + crop.growingDays,
      displayStart: start,
      displayEnd: start + crop.growingDays,
    };
  });

  // Sort by end time (greedy criterion)
  activities.sort((a, b) => a.endDay - b.endDay);

  trace.steps.push({
    step: 1,
    action: 'Sort by Harvest Time',
    detail: `Sorted ${activities.length} crops by harvest end date (earliest first). This is the greedy criterion for activity selection.`,
    sortedOrder: activities.map(a => `${a.emoji} ${a.name}: Day ${a.startDay}–${a.endDay}`),
  });

  // Schedule crops across multiple plots
  const plots = Array.from({ length: numPlots }, (_, i) => ({
    id: i + 1,
    crops: [],
    lastEndDay: 0,
  }));

  const scheduled = [];
  const rejected = [];
  let stepCount = 2;

  for (const activity of activities) {
    // Find the best plot for this activity (first fit)
    let bestPlot = null;
    for (const plot of plots) {
      if (activity.startDay >= plot.lastEndDay) {
        if (!bestPlot || plot.lastEndDay > bestPlot.lastEndDay) {
          bestPlot = plot;
        }
      }
    }

    if (bestPlot) {
      bestPlot.crops.push(activity);
      bestPlot.lastEndDay = activity.endDay;
      scheduled.push({
        ...activity,
        plotId: bestPlot.id,
      });

      trace.steps.push({
        step: stepCount++,
        action: `Schedule ${activity.name}`,
        detail: `✓ Assigned "${activity.name}" to Plot ${bestPlot.id}. Growing: Day ${activity.startDay}–${activity.endDay} (${activity.growingDays} days). No overlap with previous crops.`,
        cropId: activity.id,
        plotId: bestPlot.id,
        accepted: true,
      });
    } else {
      rejected.push(activity);

      trace.steps.push({
        step: stepCount++,
        action: `Reject ${activity.name}`,
        detail: `✗ Cannot schedule "${activity.name}" (Day ${activity.startDay}–${activity.endDay}). Overlaps with existing crops on all ${numPlots} plots.`,
        cropId: activity.id,
        accepted: false,
      });
    }
  }

  // Calculate total metrics
  const totalProfit = scheduled.reduce((s, c) => s + c.profitPerAcre, 0);
  const totalYield = scheduled.reduce((s, c) => s + c.yieldPerAcre, 0);

  trace.steps.push({
    step: stepCount,
    action: 'Complete',
    detail: `Scheduled ${scheduled.length} crops across ${numPlots} plots. Rejected ${rejected.length} crops due to time conflicts. Total expected profit: ${formatCurrency(totalProfit)}.`,
  });

  // Build Gantt chart data
  const ganttData = plots.map(plot => ({
    plotId: plot.id,
    plotLabel: `Plot ${plot.id}`,
    crops: plot.crops.map(c => ({
      name: c.name,
      emoji: c.emoji,
      startDay: c.startDay,
      endDay: c.endDay,
      duration: c.growingDays,
      color: c.color,
      season: c.season,
      profit: c.profitPerAcre,
    })),
  }));

  // Month labels for Gantt
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthStarts = [1, 32, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335];

  return {
    scheduled,
    rejected,
    plots: ganttData,
    totalProfit,
    totalYield,
    totalCrops: scheduled.length,
    months,
    monthStarts,
    trace,
  };
}


/**
 * Crop Calendar Builder
 * Creates an annual planting calendar using greedy assignment
 * 
 * @param {string} season - Target season to optimize
 * @param {number} maxLand - Available land
 * @returns {Object} Calendar data
 */
function buildCropCalendar(season, maxLand) {
  const crops = season ? getCropsBySeason(season) : CROPS_DATABASE;
  
  // Sort by profit/growing day ratio (most efficient crops first)
  const sorted = [...crops]
    .filter(c => c.profitPerAcre > 0)
    .sort((a, b) => (b.profitPerAcre / b.growingDays) - (a.profitPerAcre / a.growingDays));

  const calendar = [];
  let totalDays = 0;
  const maxDays = 365;
  let landUsed = 0;

  for (const crop of sorted) {
    if (landUsed >= maxLand) break;
    if (totalDays + crop.growingDays <= maxDays) {
      calendar.push({
        ...crop,
        startDay: totalDays,
        endDay: totalDays + crop.growingDays,
      });
      totalDays += crop.growingDays + 15; // 15 day gap between crops
      landUsed++;
    }
  }

  return {
    calendar,
    totalDays: totalDays - 15,
    cropsPlanned: calendar.length,
    totalProfit: calendar.reduce((s, c) => s + c.profitPerAcre, 0),
  };
}
